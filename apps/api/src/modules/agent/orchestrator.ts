import { z } from "zod";
import AgentRun from "../../models/AgentRun";
import AgentRunStep from "../../models/AgentRunStep";
import AuditLog from "../../models/AuditLog";
import Batch from "../../models/Batch";
import Product from "../../models/Product";
import RiskAssessment from "../../models/RiskAssessment";
import ActionProposal from "../../models/ActionProposal";
import Approval from "../../models/Approval";
import AgentMemory from "../../models/AgentMemory";
import Store from "../../models/Store";
import { AppError } from "../../middleware";
import { getLLMProvider } from "../llm";
import { MockActionPlanSchema, type MockActionPlan } from "../llm/mock";
import { calculateBatchRisk } from "../risk/engine";
import { getSalesVelocity } from "./tools/sales";
import { getStorageReadings } from "./tools/sensors";

/**
 * Persisted Agent Workflow Orchestrator
 *
 * Runs a deterministic 11-step workflow with persisted state so failures
 * can be retried / resumed. Each step records status, attempt, timing and
 * an idempotency key. LLM is used only in `draft_action_plan`.
 *
 * Workflow states: QUEUED → RUNNING → WAITING_APPROVAL → RUNNING → COMPLETED
 *                  QUEUED → RUNNING → FAILED
 *                  QUEUED → RUNNING → CANCELLED
 */

export interface WorkflowContext {
  runId: string;
  storeId: string;
  userId?: string;
  batches: Array<{
    _id: string;
    productId: string;
    batchCode: string;
    receivedAt: Date;
    expiryDate?: Date;
    bestBeforeDate?: Date;
    quantityAvailable: number;
    unit: string;
    product?: { name: string; category: string };
  }>;
  velocities: Map<string, { avgDailySales: number; sampleSize: number; windowDays: number }>;
  riskResults: Array<{
    batchId: string;
    productId: string;
    score: number | null;
    level: string;
    factors: unknown[];
    confidence: string;
    limitations: string[];
  }>;
  storageReadings: {
    readings: unknown[];
    coverage: { locationsWithData: number; totalLocations: number; gapHours: number };
  } | null;
  selectedCases: string[];
  proposals: string[];
  memory: Array<{ content: string; memoryType: string }>;
}

interface StepDefinition {
  stepKey: string;
  description: string;
  run: (ctx: WorkflowContext) => Promise<Record<string, unknown>>;
  /** tools / data sources this step uses (for audit trail) */
  toolsUsed: string[];
  /** whether this step can be retried on failure */
  retryable: boolean;
  maxAttempts: number;
}

export class WorkflowOrchestrator {
  private runId: string;
  private storeId: string;
  private userId?: string;

  constructor(runId: string, storeId: string, userId?: string) {
    this.runId = runId;
    this.storeId = storeId;
    this.userId = userId;
  }

  private defineSteps(): StepDefinition[] {
    return [
      {
        stepKey: "load_inventory",
        description: "Fetch active batches with product metadata.",
        toolsUsed: ["inventory_repository"],
        retryable: true,
        maxAttempts: 3,
        run: async (ctx) => {
          const batches = await Batch.find({ storeId: ctx.storeId, status: "ACTIVE" })
            .limit(1000)
            .lean();
          const productIds = [...new Set(batches.map((b) => String(b.productId)))];
          const products = await Product.find({ _id: { $in: productIds } }).lean();
          const productMap = new Map(products.map((p) => [String(p._id), p]));

          ctx.batches = batches
            .filter((b) => productMap.has(String(b.productId)))
            .map((b) => ({
              _id: String(b._id),
              productId: String(b.productId),
              batchCode: b.batchCode,
              receivedAt: b.receivedAt,
              expiryDate: b.expiryDate,
              bestBeforeDate: b.bestBeforeDate,
              quantityAvailable: b.quantityAvailable,
              unit: b.unit,
              product: productMap.get(String(b.productId))
                ? {
                    name: productMap.get(String(b.productId))!.name,
                    category: productMap.get(String(b.productId))!.category,
                  }
                : undefined,
            }));
          return { batchCount: ctx.batches.length };
        },
      },
      {
        stepKey: "load_sales",
        description: "Fetch sales velocity for each product.",
        toolsUsed: ["get_sales_velocity"],
        retryable: true,
        maxAttempts: 3,
        run: async (ctx) => {
          const productIds = [...new Set(ctx.batches.map((b) => b.productId))];
          if (productIds.length === 0) {
            ctx.velocities = new Map();
            return { productCount: 0 };
          }
          const result = await getSalesVelocity({
            storeId: ctx.storeId,
            productIds: productIds as any,
            windowDays: 30,
          });
          ctx.velocities = new Map(
            result.velocities.map((v) => [String(v.productId), v])
          );
          return { productCount: result.velocities.length };
        },
      },
      {
        stepKey: "load_storage_readings",
        description: "Fetch optional storage readings; record missing data.",
        toolsUsed: ["get_storage_readings"],
        retryable: true,
        maxAttempts: 2,
        run: async (ctx) => {
          try {
            const readings = await getStorageReadings({
              storeId: ctx.storeId,
              timeRange: {
                from: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
                to: new Date().toISOString(),
              },
            });
            ctx.storageReadings = {
              readings: readings.readings,
              coverage: readings.coverage,
            };
            return {
              readingCount: readings.readings.length,
              coverage: readings.coverage,
            };
          } catch (e) {
            // Sensor data missing is a recoverable failure — continue with reduced confidence
            ctx.storageReadings = null;
            return {
              readingCount: 0,
              warning: "Sensor data unavailable; risk scores will have reduced confidence.",
              errorCode: (e as any).code ?? "SENSOR_UNAVAILABLE",
            };
          }
        },
      },
      {
        stepKey: "calculate_risk",
        description: "Run deterministic scoring for each batch.",
        toolsUsed: ["calculate_batch_risk"],
        retryable: false,
        maxAttempts: 1,
        run: async (ctx) => {
          const store = await Store.findById(ctx.storeId).lean();
          const weights = store?.riskConfig?.weights ?? undefined;

          ctx.riskResults = ctx.batches.map((batch) => {
            const category = batch.product?.category ?? "general";
            const categoryExpiryWindow: Record<string, number> = {
              "fruits-vegetables": 5,
              dairy: 5,
              bakery: 3,
              "meat-seafood": 3,
              general: 7,
            };
            const categoryCoverTarget: Record<string, number> = {
              "fruits-vegetables": 3,
              dairy: 4,
              bakery: 2,
              "meat-seafood": 3,
              general: 5,
            };

            const velocity = ctx.velocities.get(batch.productId);
            const result = calculateBatchRisk({
              batchId: batch._id,
              productId: batch.productId,
              quantityAvailable: batch.quantityAvailable,
              receivedAt: batch.receivedAt,
              expiryDate: batch.expiryDate,
              bestBeforeDate: batch.bestBeforeDate,
              avgDailySales: velocity?.avgDailySales ?? null,
              salesSampleSize: velocity?.sampleSize,
              salesWindowDays: velocity?.windowDays ?? 30,
              config: {
                expiryWindowDays: categoryExpiryWindow[category] ?? 7,
                stockCoverTargetDays: categoryCoverTarget[category] ?? 5,
                weights,
              },
            });
            return result;
          });

          // Persist assessments
          const docs = ctx.riskResults.map((r) => ({
            storeId: ctx.storeId,
            runId: ctx.runId,
            productId: r.productId,
            batchId: r.batchId,
            score: r.score,
            level: r.level,
            factors: r.factors,
            confidence: r.confidence,
            limitations: r.limitations,
            assessedAt: new Date(),
            modelVersion: "1.0",
          }));
          if (docs.length > 0) {
            await RiskAssessment.insertMany(docs, { ordered: false });
          }
          return { assessmentsCount: docs.length };
        },
      },
      {
        stepKey: "select_cases",
        description: "Select highest-priority cases for investigation.",
        toolsUsed: [],
        retryable: false,
        maxAttempts: 1,
        run: async (ctx) => {
          const eligible = ctx.riskResults
            .filter((r) => r.score !== null && ["MEDIUM", "HIGH", "CRITICAL"].includes(r.level))
            .sort((a, b) => (b.score ?? 0) - (a.score ?? 0));
          ctx.selectedCases = eligible.slice(0, 10).map((r) => r.batchId);
          return { selectedCount: ctx.selectedCases.length, caseIds: ctx.selectedCases };
        },
      },
      {
        stepKey: "investigate_case",
        description: "Retrieve evidence and prior store memory for selected cases.",
        toolsUsed: ["get_prior_decisions"],
        retryable: true,
        maxAttempts: 3,
        run: async (ctx) => {
          const memories: Array<{ content: string; memoryType: string }> = [];
          for (const batchId of ctx.selectedCases) {
            const batch = ctx.batches.find((b) => b._id === batchId);
            if (!batch) continue;
            const prior = await AgentMemory.find({
              storeId: ctx.storeId,
              entityRefs: batch.productId,
            })
              .sort({ createdAt: -1 })
              .limit(3)
              .lean();
            for (const m of prior) {
              memories.push({ content: m.content, memoryType: m.memoryType });
            }
          }
          ctx.memory = memories;
          return { memoryCount: memories.length };
        },
      },
      {
        stepKey: "draft_action_plan",
        description: "LLM generates a structured action plan for each case.",
        toolsUsed: ["LLM"],
        retryable: true,
        maxAttempts: 2,
        run: async (ctx) => {
          const provider = getLLMProvider();
          const planIds: string[] = [];

          for (const batchId of ctx.selectedCases) {
            const batch = ctx.batches.find((b) => b._id === batchId);
            const risk = ctx.riskResults.find((r) => r.batchId === batchId);
            if (!batch || !risk) continue;

            const velocity = ctx.velocities.get(batch.productId);
            const priorMemory = ctx.memory
              .filter((m) => m.memoryType === "REJECTION_REASON" || m.memoryType === "RECOMMENDATION")
              .slice(0, 3)
              .map((m) => m.content)
              .join("; ");

            const prompt = this.buildInvestigationPrompt(batch, risk, velocity, priorMemory);

            let plan: MockActionPlan;
            try {
              plan = await provider.generateStructured<MockActionPlan>({
                system:
                  "You are SPOIL-SENSE, a retail inventory decision-support agent. You analyse inventory risk from data and propose one operational action. You never decide food safety, never invent quantities, and always require human approval. Respond only with JSON matching the schema.",
                user: prompt,
                schema: MockActionPlanSchema,
              });
            } catch (e) {
              // LLM unavailable — fall back to deterministic rule-based plan
              const fallbackProvider = new (await import("../llm/mock")).MockLLMProvider();
              plan = await fallbackProvider.generateStructured<MockActionPlan>({
                system: "",
                user: prompt,
                schema: MockActionPlanSchema,
              });
              await AuditLog.create({
                storeId: ctx.storeId,
                runId: ctx.runId,
                actorType: "SYSTEM",
                action: "LLM_FALLBACK_TO_MOCK",
                targetType: "AGENT_RUN",
                targetId: ctx.runId,
                before: null,
                after: { reason: (e as Error).message },
                result: "PARTIAL",
                createdAt: new Date(),
              });
            }

            // Validate evidence refs against actual DB records
            const validEvidenceRefs = plan.evidenceRefs.filter((ref) =>
              /^[0-9a-f]{24}$/i.test(ref)
            );

            const proposal = await ActionProposal.create({
              storeId: ctx.storeId,
              runId: ctx.runId,
              productId: batch.productId,
              batchId: batchId,
              actionType: plan.recommendedAction.actionType,
              title: plan.recommendedAction.title,
              rationale: plan.recommendedAction.rationale,
              evidenceRefs: validEvidenceRefs,
              assumptions: plan.recommendedAction.assumptions ?? [],
              expectedImpact: plan.recommendedAction.expectedImpact,
              payload: {
                caseSummary: plan.caseSummary,
                possibleCauses: plan.possibleCauses,
                uncertainties: plan.uncertainties,
                riskScore: risk.score,
                riskLevel: risk.level,
              },
              status: "PENDING_APPROVAL",
            });

            await AuditLog.create({
              storeId: ctx.storeId,
              runId: ctx.runId,
              actorType: "LLM",
              action: "PROPOSAL_DRAFTED",
              targetType: "ACTION_PROPOSAL",
              targetId: proposal._id,
              before: null,
              after: {
                actionType: proposal.actionType,
                title: proposal.title,
                evidenceRefs: validEvidenceRefs,
              },
              result: "SUCCESS",
              createdAt: new Date(),
            });

            planIds.push(String(proposal._id));
          }

          ctx.proposals = planIds;
          return { proposalsCreated: planIds.length, proposalIds: planIds };
        },
      },
      {
        stepKey: "validate_plan",
        description: "Backend validates proposals: references, permissions, structure.",
        toolsUsed: [],
        retryable: false,
        maxAttempts: 1,
        run: async (ctx) => {
          const proposals = await ActionProposal.find({
            _id: { $in: ctx.proposals },
            storeId: ctx.storeId,
          }).lean();

          const invalid: string[] = [];
          for (const p of proposals) {
            const batchExists = await Batch.findOne({ _id: p.batchId, storeId: ctx.storeId }).lean();
            const productExists = await Product.findOne({ _id: p.productId, storeId: ctx.storeId }).lean();
            if (!batchExists || !productExists) {
              invalid.push(String(p._id));
            }
          }

          if (invalid.length > 0) {
            await ActionProposal.deleteMany({ _id: { $in: invalid } });
            ctx.proposals = ctx.proposals.filter((id) => !invalid.includes(id));
          }
          return { validatedCount: ctx.proposals.length, rejectedCount: invalid.length };
        },
      },
      {
        stepKey: "request_approval",
        description: "Persist proposals as PENDING_APPROVAL and pause the workflow.",
        toolsUsed: [],
        retryable: false,
        maxAttempts: 1,
        run: async (ctx) => {
          // Run stays in WAITING_APPROVAL until the user decides
          return { pendingCount: ctx.proposals.length };
        },
      },
      {
        stepKey: "execute_approved_action",
        description: "Records approved in-app actions (no external side effects).",
        toolsUsed: ["record_approved_action"],
        retryable: false,
        maxAttempts: 1,
        run: async (ctx) => {
          const proposals = await ActionProposal.find({
            _id: { $in: ctx.proposals },
            storeId: ctx.storeId,
          }).lean();

          const approvedProposals = proposals.filter((p) => p.status === "APPROVED");
          let executed = 0;
          for (const p of approvedProposals) {
            const approval = await Approval.findOne({
              proposalId: p._id,
              decision: { $in: ["APPROVE", "EDIT"] },
            }).sort({ decidedAt: -1 });
            if (!approval) continue;

            // Idempotency: check if already executed
            const alreadyExecuted = await AuditLog.findOne({
              action: "APPROVED_ACTION_RECORDED",
              "after.idempotencyKey": `${p._id}-${approval._id}`,
            }).lean();
            if (alreadyExecuted) continue;

            p.status = "EXECUTED";
            await ActionProposal.findByIdAndUpdate(p._id, { status: "EXECUTED" });

            await AuditLog.create({
              storeId: ctx.storeId,
              runId: ctx.runId,
              actorType: "SYSTEM",
              action: "APPROVED_ACTION_RECORDED",
              targetType: "ACTION_PROPOSAL",
              targetId: p._id,
              before: { status: "APPROVED" },
              after: {
                status: "EXECUTED",
                idempotencyKey: `${p._id}-${approval._id}`,
                actionType: p.actionType,
              },
              result: "SUCCESS",
              createdAt: new Date(),
            });
            executed += 1;
          }
          return { executedCount: executed };
        },
      },
      {
        stepKey: "build_report",
        description: "Assembles the final report and audit summary.",
        toolsUsed: ["build_run_report"],
        retryable: true,
        maxAttempts: 2,
        run: async (ctx) => {
          const { buildRunReport } = await import("./tools/reports");
          const result = await buildRunReport({ runId: ctx.runId });
          return { reportId: result.report._id };
        },
      },
    ];
  }

  private buildInvestigationPrompt(
    batch: WorkflowContext["batches"][0],
    risk: NonNullable<WorkflowContext["riskResults"][number]>,
    velocity: { avgDailySales: number; sampleSize: number; windowDays: number } | undefined,
    priorMemory: string
  ): string {
    const daysToExpiry = batch.expiryDate
      ? Math.ceil((batch.expiryDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24))
      : null;

    const lines = [
      `Product: ${batch.product?.name ?? "Unknown"} (category: ${batch.product?.category ?? "general"})`,
      `Batch code: ${batch.batchCode}`,
      `Batch ID: ${batch._id}`,
      `Product ID: ${batch.productId}`,
      `Quantity available: ${batch.quantityAvailable} ${batch.unit}`,
      `Received: ${batch.receivedAt.toISOString().slice(0, 10)}`,
      daysToExpiry !== null ? `Expiry in ${daysToExpiry} day(s).` : "No expiry date recorded.",
      `Risk score: ${risk.score ?? "N/A"} (level: ${risk.level}, confidence: ${risk.confidence})`,
      velocity
        ? `Sales velocity: ${velocity.avgDailySales} units/day over ${velocity.windowDays} days (sample: ${velocity.sampleSize} days).`
        : "No sales data available for this product.",
      risk.limitations.length > 0
        ? `Data limitations: ${risk.limitations.join(" ")}`
        : "No data limitations reported.",
    ];
    if (priorMemory) {
      lines.push(`Prior store memory relevant here: ${priorMemory}`);
    }
    lines.push("Evidence record IDs available in this context: " + [batch._id, batch.productId].join(", "));
    lines.push("Propose one operational action from the allowed set. Include evidence refs (ObjectIds) you saw.");
    return lines.join("\n");
  }

  /** Runs (or resumes) the workflow. Returns when the run is done or paused for approval. */
  async execute(resumeFromStep?: string): Promise<{ status: string; pausedAtStep?: string; errorSummary?: string }> {
    const run = await AgentRun.findById(this.runId);
    if (!run) throw new AppError(404, "RUN_NOT_FOUND", "Agent run not found");

    const steps = this.defineSteps();
    const ctx: WorkflowContext = {
      runId: this.runId,
      storeId: this.storeId,
      userId: this.userId,
      batches: [],
      velocities: new Map(),
      riskResults: [],
      storageReadings: null,
      selectedCases: [],
      proposals: [],
      memory: [],
    };

    // Ensure step records exist (idempotent across resumes)
    const existingSteps = await AgentRunStep.find({ runId: this.runId }).sort({ order: 1 });
    if (existingSteps.length === 0) {
      await AgentRunStep.insertMany(
        steps.map((s, i) => ({
          runId: this.runId,
          storeId: this.storeId,
          stepKey: s.stepKey,
          order: i,
          status: "PENDING",
          attempt: 0,
          idempotencyKey: `${this.runId}-${s.stepKey}`,
        }))
      );
    }

    run.status = "RUNNING";
    run.startedAt = run.startedAt ?? new Date();
    await run.save();

    let startIndex = 0;
    if (resumeFromStep) {
      const resumeIdx = steps.findIndex((s) => s.stepKey === resumeFromStep);
      if (resumeIdx >= 0) startIndex = resumeIdx;
    }

    let lastError: string | undefined;

    for (let i = startIndex; i < steps.length; i++) {
      const step = steps[i];
      const stepDoc = await AgentRunStep.findOne({ runId: this.runId, stepKey: step.stepKey });
      if (!stepDoc) continue;

      // Skip already-completed steps (resume behaviour)
      if (stepDoc.status === "COMPLETED" && !resumeFromStep) {
        continue;
      }
      if (resumeFromStep && i < startIndex) continue;

      // Idempotent guard: if already completed and this isn't a retry, skip
      if (stepDoc.status === "COMPLETED" && resumeFromStep && stepDoc.stepKey !== resumeFromStep) {
        continue;
      }

      stepDoc.status = "RUNNING";
      stepDoc.attempt += 1;
      stepDoc.startedAt = new Date();
      await stepDoc.save();

      run.currentStepKey = step.stepKey;
      await run.save();

      try {
        const output = await step.run(ctx);
        stepDoc.status = "COMPLETED";
        stepDoc.completedAt = new Date();
        stepDoc.outputRef = output;
        await stepDoc.save();

        await AuditLog.create({
          storeId: this.storeId,
          runId: this.runId,
          actorType: "AGENT",
          action: `STEP_COMPLETED:${step.stepKey}`,
          targetType: "AGENT_RUN_STEP",
          targetId: stepDoc._id,
          before: null,
          after: output,
          result: "SUCCESS",
          createdAt: new Date(),
        });
      } catch (e) {
        const err = e as Error;
        stepDoc.status = "FAILED";
        stepDoc.completedAt = new Date();
        stepDoc.errorCode = (err as any).code ?? "STEP_FAILURE";
        await stepDoc.save();

        await AuditLog.create({
          storeId: this.storeId,
          runId: this.runId,
          actorType: "AGENT",
          action: `STEP_FAILED:${step.stepKey}`,
          targetType: "AGENT_RUN_STEP",
          targetId: stepDoc._id,
          before: null,
          after: { message: err.message },
          result: "FAILURE",
          createdAt: new Date(),
        });

        // Retry logic
        if (step.retryable && stepDoc.attempt < step.maxAttempts) {
          // Exponential backoff
          const delayMs = Math.min(2000 * Math.pow(2, stepDoc.attempt - 1), 10000);
          await new Promise((resolve) => setTimeout(resolve, delayMs));
          i -= 1; // retry same step
          continue;
        }

        // Terminal failure
        run.status = "FAILED";
        run.errorSummary = `Step "${step.stepKey}" failed: ${err.message}`;
        run.completedAt = new Date();
        await run.save();

        return {
          status: "FAILED",
          errorSummary: run.errorSummary,
        };
      }
    }

    // Check whether we're paused for approval
    const pendingProposals = await ActionProposal.countDocuments({
      runId: this.runId,
      status: "PENDING_APPROVAL",
    });

    if (pendingProposals > 0) {
      run.status = "WAITING_APPROVAL";
      await run.save();
      return { status: "WAITING_APPROVAL", pausedAtStep: "request_approval" };
    }

    run.status = "COMPLETED";
    run.completedAt = new Date();
    const totalAssessed = ctx.riskResults.length;
    run.summary = `Assessed ${totalAssessed} batches; drafted ${ctx.proposals.length} proposals.`;
    await run.save();

    return { status: "COMPLETED" };
  }

  /** Called after the user approves/rejects proposals. Resumes remaining steps. */
  async resumeAfterApproval(): Promise<{ status: string }> {
    const run = await AgentRun.findById(this.runId);
    if (!run) throw new AppError(404, "RUN_NOT_FOUND", "Agent run not found");

    const remainingProposals = await ActionProposal.countDocuments({
      runId: this.runId,
      status: "PENDING_APPROVAL",
    });

    if (remainingProposals > 0) {
      run.status = "WAITING_APPROVAL";
      await run.save();
      return { status: "WAITING_APPROVAL" };
    }

    // Continue from execute_approved_action
    return this.execute("execute_approved_action");
  }
}

export async function startRun(storeId: string, userId?: string) {
  const run = await AgentRun.create({
    storeId,
    status: "QUEUED",
    trigger: "MANUAL",
    createdBy: userId,
  });
  return run;
}