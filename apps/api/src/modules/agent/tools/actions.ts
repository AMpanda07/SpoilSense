import {
  CreateActionProposalInputSchema,
  CreateActionProposalOutputSchema,
  CreateActionProposalInput,
  CreateActionProposalOutput,
  SubmitForApprovalInputSchema,
  SubmitForApprovalOutputSchema,
  SubmitForApprovalInput,
  SubmitForApprovalOutput,
  RecordApprovedActionInputSchema,
  RecordApprovedActionOutputSchema,
  RecordApprovedActionInput,
  RecordApprovedActionOutput,
} from "@spoilsense/contracts";
import ActionProposal from "../../../models/ActionProposal";
import Approval from "../../../models/Approval";
import AuditLog from "../../../models/AuditLog";
import Batch from "../../../models/Batch";
import Product from "../../../models/Product";
import RiskAssessment from "../../../models/RiskAssessment";
import { AppError } from "../../../middleware";
import mongoose from "mongoose";

/**
 * Typed tools: create_action_proposal, submit_for_approval, record_approved_action
 * Side effects: DB writes (proposals / approvals / audit records)
 * No external actions (no emails, prices, disposal, transfers).
 */

export async function createActionProposal(input: CreateActionProposalInput): Promise<CreateActionProposalOutput> {
  const parsed = CreateActionProposalInputSchema.parse(input);

  // Validate references exist
  const [batch, product] = await Promise.all([
    Batch.findOne({ _id: parsed.batchId, storeId: parsed.storeId }).lean(),
    Product.findOne({ _id: parsed.productId, storeId: parsed.storeId }).lean(),
  ]);
  if (!batch) throw new AppError(404, "BATCH_NOT_FOUND", "Batch not found in store");
  if (!product) throw new AppError(404, "PRODUCT_NOT_FOUND", "Product not found in store");

  // Validate evidence references are valid ObjectIds for this store
  const validEvidenceRefs: string[] = [];
  for (const ref of parsed.evidenceRefs) {
    const found =
      (await Batch.findOne({ _id: ref, storeId: parsed.storeId }).lean()) ||
      (await Product.findOne({ _id: ref, storeId: parsed.storeId }).lean()) ||
      (await RiskAssessment.findOne({ _id: ref, storeId: parsed.storeId }).lean());
    if (found) validEvidenceRefs.push(ref);
    else {
      // reject invalid reference
      await AuditLog.create({
        storeId: parsed.storeId,
        runId: parsed.runId,
        actorType: "AGENT",
        action: "PROPOSAL_INVALID_EVIDENCE_REF",
        targetType: "ACTION_PROPOSAL",
        targetId: null,
        before: null,
        after: { evidenceRef: ref },
        result: "FAILURE",
        createdAt: new Date(),
      });
      throw new AppError(400, "INVALID_EVIDENCE_REF", `Evidence ref ${ref} does not exist in store`);
    }
  }

  const proposal = await ActionProposal.create({
    storeId: parsed.storeId,
    runId: parsed.runId,
    productId: parsed.productId,
    batchId: parsed.batchId,
    actionType: parsed.actionType,
    title: parsed.title,
    rationale: parsed.rationale,
    evidenceRefs: validEvidenceRefs,
    assumptions: parsed.assumptions,
    expectedImpact: parsed.expectedImpact,
    payload: parsed.payload,
    status: "PENDING_APPROVAL",
  });

  await AuditLog.create({
    storeId: parsed.storeId,
    runId: parsed.runId,
    actorType: "AGENT",
    action: "PROPOSAL_CREATED",
    targetType: "ACTION_PROPOSAL",
    targetId: proposal._id,
    before: null,
    after: { actionType: parsed.actionType, batchId: parsed.batchId, productId: parsed.productId },
    result: "SUCCESS",
    createdAt: new Date(),
  });

  return CreateActionProposalOutputSchema.parse({
    proposal: {
      ...proposal.toObject(),
      _id: String(proposal._id),
      storeId: String(proposal.storeId),
      runId: String(proposal.runId),
      productId: String(proposal.productId),
      batchId: String(proposal.batchId),
      evidenceRefs: validEvidenceRefs,
      createdAt: proposal.createdAt?.toISOString(),
      updatedAt: proposal.updatedAt?.toISOString(),
    },
  });
}

export async function submitForApproval(input: SubmitForApprovalInput): Promise<SubmitForApprovalOutput> {
  const parsed = SubmitForApprovalInputSchema.parse(input);

  const proposal = await ActionProposal.findById(parsed.proposalId);
  if (!proposal) throw new AppError(404, "PROPOSAL_NOT_FOUND", "Proposal not found");
  if (proposal.status !== "PENDING_APPROVAL") {
    throw new AppError(409, "PROPOSAL_ALREADY_DECIDED", `Proposal is already ${proposal.status}`);
  }

  proposal.status = "PENDING_APPROVAL";
  await proposal.save();

  return SubmitForApprovalOutputSchema.parse({
    proposal: {
      ...proposal.toObject(),
      _id: String(proposal._id),
      storeId: String(proposal.storeId),
      runId: String(proposal.runId),
      productId: String(proposal.productId),
      batchId: String(proposal.batchId),
      evidenceRefs: (proposal.evidenceRefs ?? []).map(String),
      createdAt: proposal.createdAt?.toISOString(),
      updatedAt: proposal.updatedAt?.toISOString(),
    },
  });
}

/**
 * Records an approved in-app action. Idempotent via idempotencyKey.
 * Only records — does not execute external actions.
 */
export async function recordApprovedAction(input: RecordApprovedActionInput): Promise<RecordApprovedActionOutput> {
  const parsed = RecordApprovedActionInputSchema.parse(input);

  // Idempotency check: if this key was already recorded, return the previous result
  const existing = await AuditLog.findOne({
    action: "APPROVED_ACTION_RECORDED",
    "after.idempotencyKey": parsed.idempotencyKey,
  }).lean();

  if (existing) {
    // Do not execute again — return the existing record
    const proposal = await ActionProposal.findById(parsed.proposalId).lean();
    if (!proposal) throw new AppError(404, "PROPOSAL_NOT_FOUND", "Proposal not found");
    return RecordApprovedActionOutputSchema.parse({
      actionRecord: {
        proposalId: String(parsed.proposalId),
        executedAt: existing.createdAt.toISOString(),
        result: "SUCCESS",
      },
      auditEvent: {
        ...existing,
        _id: String(existing._id),
        storeId: String(existing.storeId),
        runId: existing.runId ? String(existing.runId) : undefined,
        actorId: existing.actorId ? String(existing.actorId) : undefined,
        targetId: existing.targetId ? String(existing.targetId) : undefined,
        createdAt: existing.createdAt.toISOString(),
      },
    });
  }

  const proposal = await ActionProposal.findById(parsed.proposalId);
  if (!proposal) throw new AppError(404, "PROPOSAL_NOT_FOUND", "Proposal not found");

  const approval = await Approval.findById(parsed.approvalId);
  if (!approval) throw new AppError(404, "APPROVAL_NOT_FOUND", "Approval not found");
  if (approval.proposalId.toString() !== parsed.proposalId) {
    throw new AppError(400, "APPROVAL_PROPOSAL_MISMATCH", "Approval does not match proposal");
  }
  if (approval.decision !== "APPROVE" && approval.decision !== "EDIT") {
    throw new AppError(409, "NOT_APPROVED", "Proposal was not approved by the user");
  }
  if (proposal.status !== "APPROVED") {
    throw new AppError(409, "PROPOSAL_NOT_IN_APPROVED_STATE", `Proposal status is ${proposal.status}`);
  }

  // Record the approved in-app action (demo only)
  proposal.status = "EXECUTED";
  await proposal.save();

  const auditEvent = await AuditLog.create({
    storeId: proposal.storeId,
    runId: proposal.runId,
    actorType: "SYSTEM",
    action: "APPROVED_ACTION_RECORDED",
    targetType: "ACTION_PROPOSAL",
    targetId: proposal._id,
    before: { status: "APPROVED" },
    after: { status: "EXECUTED", idempotencyKey: parsed.idempotencyKey, actionType: proposal.actionType },
    result: "SUCCESS",
    createdAt: new Date(),
  });

  return RecordApprovedActionOutputSchema.parse({
    actionRecord: {
      proposalId: String(proposal._id),
      executedAt: new Date().toISOString(),
      result: "SUCCESS",
    },
    auditEvent: {
      ...auditEvent.toObject(),
      _id: String(auditEvent._id),
      storeId: String(auditEvent.storeId),
      runId: auditEvent.runId ? String(auditEvent.runId) : undefined,
      targetId: auditEvent.targetId ? String(auditEvent.targetId) : undefined,
      createdAt: auditEvent.createdAt.toISOString(),
    },
  });
}

export const CreateActionProposalTool = {
  name: "create_action_proposal" as const,
  description: "Creates an action proposal for a batch. Writes to DB, does not execute any external action.",
  inputSchema: CreateActionProposalInputSchema,
  outputSchema: CreateActionProposalOutputSchema,
  handler: createActionProposal,
};

export const SubmitForApprovalTool = {
  name: "submit_for_approval" as const,
  description: "Marks a proposal as ready for human approval. Pauses the workflow.",
  inputSchema: SubmitForApprovalInputSchema,
  outputSchema: SubmitForApprovalOutputSchema,
  handler: submitForApproval,
};

export const RecordApprovedActionTool = {
  name: "record_approved_action" as const,
  description: "Records an approved in-app action (demo only). Idempotent via idempotencyKey.",
  inputSchema: RecordApprovedActionInputSchema,
  outputSchema: RecordApprovedActionOutputSchema,
  handler: recordApprovedAction,
};