import {
  GetPriorDecisionsInputSchema,
  GetPriorDecisionsOutputSchema,
  GetPriorDecisionsInput,
  GetPriorDecisionsOutput,
} from "@spoilsense/contracts";
import ActionProposal from "../../../models/ActionProposal";
import Approval from "../../../models/Approval";
import AgentMemory from "../../../models/AgentMemory";
import mongoose from "mongoose";

/**
 * Typed tool: get_prior_decisions
 * Side effect: none
 *
 * Retrieves prior proposals, approvals and memory for the store, scoped
 * to a product/batch if provided. Powers memory-informed reasoning.
 */
export async function getPriorDecisions(input: GetPriorDecisionsInput): Promise<GetPriorDecisionsOutput> {
  const parsed = GetPriorDecisionsInputSchema.parse(input);
  const { storeId, productId, batchId, limit } = parsed;

  const filter: Record<string, unknown> = { storeId };
  if (productId) filter.productId = productId;
  if (batchId) filter.batchId = batchId;

  const proposals = await ActionProposal.find(filter)
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean()
    .select("+createdAt");

  const proposalIds = proposals.map((p) => String(p._id));

  const approvals = await Approval.find({ proposalId: { $in: proposalIds } })
    .sort({ decidedAt: -1 })
    .lean();

  const memories = await AgentMemory.find({
    storeId,
    entityRefs: { $in: [productId, batchId].filter(Boolean) },
  })
    .sort({ createdAt: -1 })
    .limit(limit)
    .lean();

  const approvalsByProposal = new Map<string, typeof approvals>();
  for (const a of approvals) {
    const key = String(a.proposalId);
    if (!approvalsByProposal.has(key)) approvalsByProposal.set(key, []);
    approvalsByProposal.get(key)!.push(a);
  }

  const decisions = proposals.map((p) => ({
    proposal: {
      ...p,
      _id: String(p._id),
      storeId: String(p.storeId),
      runId: String(p.runId),
      productId: String(p.productId),
      batchId: String(p.batchId),
      evidenceRefs: (p.evidenceRefs ?? []).map(String),
      createdAt: p.createdAt?.toISOString(),
      updatedAt: p.updatedAt?.toISOString(),
    },
    approval: approvalsByProposal.has(String(p._id))
      ? (() => {
          const a = approvalsByProposal.get(String(p._id))![0];
          return {
            ...a,
            _id: String(a._id),
            storeId: String(a.storeId),
            proposalId: String(a.proposalId),
            actorId: a.actorId ? String(a.actorId) : undefined,
            decidedAt: a.decidedAt.toISOString(),
          };
        })()
      : undefined,
    memory: memories.length > 0
      ? (() => {
          const m = memories[0];
          return {
            ...m,
            _id: String(m._id),
            storeId: String(m.storeId),
            entityRefs: (m.entityRefs ?? []).map(String),
            createdAt: m.createdAt?.toISOString(),
            updatedAt: m.updatedAt?.toISOString(),
            expiresAt: m.expiresAt?.toISOString(),
          };
        })()
      : undefined,
  }));

  return GetPriorDecisionsOutputSchema.parse({ decisions });
}

export const GetPriorDecisionsTool = {
  name: "get_prior_decisions" as const,
  description: "Fetches prior proposals, approvals and memory for a store/product/batch. Read-only.",
  inputSchema: GetPriorDecisionsInputSchema,
  outputSchema: GetPriorDecisionsOutputSchema,
  handler: getPriorDecisions,
};