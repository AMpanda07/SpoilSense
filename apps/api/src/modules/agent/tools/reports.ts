import {
  BuildRunReportInputSchema,
  BuildRunReportOutputSchema,
  BuildRunReportInput,
  BuildRunReportOutput,
} from "@spoilsense/contracts";
import RiskAssessment from "../../../models/RiskAssessment";
import ActionProposal from "../../../models/ActionProposal";
import Approval from "../../../models/Approval";
import AgentRunStep from "../../../models/AgentRunStep";
import AgentRun from "../../../models/AgentRun";
import Product from "../../../models/Product";
import AuditLog from "../../../models/AuditLog";
import { AppError } from "../../../middleware";

/**
 * Typed tool: build_run_report
 * Side effect: stores a Report document
 *
 * Assembles a concise summary the store owner can read in under 2 minutes.
 */
export async function buildRunReport(input: BuildRunReportInput): Promise<BuildRunReportOutput> {
  const parsed = BuildRunReportInputSchema.parse(input);

  const run = await AgentRun.findById(parsed.runId).lean();
  if (!run) throw new AppError(404, "RUN_NOT_FOUND", "Agent run not found");

  const [steps, assessments, proposals, approvals, auditEvents] = await Promise.all([
    AgentRunStep.find({ runId: parsed.runId }).sort({ order: 1 }).lean(),
    RiskAssessment.find({ runId: parsed.runId }).sort({ score: -1 }).limit(20).lean(),
    ActionProposal.find({ runId: parsed.runId }).sort({ createdAt: 1 }).lean(),
    Approval.find({ proposalId: { $in: [] } }).lean(),
    AuditLog.find({ runId: parsed.runId }).sort({ createdAt: 1 }).lean(),
  ]);

  // Get product names
  const productIds = [...new Set(assessments.map((a) => String(a.productId)))];
  const products = await Product.find({ _id: { $in: productIds } }).lean();
  const productMap = new Map(products.map((p) => [String(p._id), p]));

  const approvalsForRun = await Approval.find({
    proposalId: { $in: proposals.map((p) => p._id) },
  }).lean();

  const approvalByProposal = new Map(approvalsForRun.map((a) => [String(a.proposalId), a]));

  const topRisks = assessments
    .filter((a) => a.score !== null)
    .slice(0, 5)
    .map((a) => {
      const product = productMap.get(String(a.productId));
      return {
        batchId: String(a.batchId),
        productName: product?.name ?? "Unknown product",
        score: a.score ?? 0,
        level: a.level,
        summary: a.factors.map((f) => f.explanation ?? "").filter(Boolean).join(" "),
      };
    });

  const proposalSummaries = proposals.map((p) => ({
    proposalId: String(p._id),
    actionType: p.actionType,
    title: p.title,
    status: p.status,
    decision: approvalByProposal.get(String(p._id))?.decision,
  }));

  const failedSteps = steps.filter((s) => s.status === "FAILED");
  const retriedSteps = steps.filter((s) => s.attempt > 1);

  const unresolvedIssues: Array<{ description: string; severity: "LOW" | "MEDIUM" | "HIGH" }> = [];
  for (const step of failedSteps) {
    unresolvedIssues.push({
      description: `Step "${step.stepKey}" failed after ${step.attempt} attempt(s)${step.errorCode ? ` (${step.errorCode})` : ""}.`,
      severity: "HIGH",
    });
  }
  const insufficientData = assessments.filter((a) => a.level === "INSUFFICIENT_DATA");
  if (insufficientData.length > 0) {
    unresolvedIssues.push({
      description: `${insufficientData.length} batch(es) had insufficient data for a reliable risk score.`,
      severity: "MEDIUM",
    });
  }

  const dataQualityWarnings: string[] = [];
  for (const a of assessments) {
    for (const lim of a.limitations) {
      if (!dataQualityWarnings.includes(lim)) dataQualityWarnings.push(lim);
    }
  }

  const report = {
    runId: parsed.runId,
    storeId: run.storeId,
    generatedAt: new Date().toISOString(),
    topRisks,
    proposals: proposalSummaries,
    unresolvedIssues,
    dataQualityWarnings: dataQualityWarnings.slice(0, 10),
    auditSummary: {
      totalSteps: steps.length,
      failedSteps: failedSteps.length,
      retriedSteps: retriedSteps.length,
      approvalsGranted: approvalsForRun.filter((a) => a.decision === "APPROVE" || a.decision === "EDIT").length,
      approvalsRejected: approvalsForRun.filter((a) => a.decision === "REJECT").length,
    },
  };

  const { Report } = await import("../../../models/Report");
  const doc = await Report.create({ ...report });

  return BuildRunReportOutputSchema.parse({
    report: {
      ...report,
      _id: String(doc._id),
    },
  });
}

export const BuildRunReportTool = {
  name: "build_run_report" as const,
  description: "Builds a concise, human-readable report for a completed run. Stores a report document.",
  inputSchema: BuildRunReportInputSchema,
  outputSchema: BuildRunReportOutputSchema,
  handler: buildRunReport,
};