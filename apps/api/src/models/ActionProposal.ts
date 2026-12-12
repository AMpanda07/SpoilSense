import mongoose, { Document, Schema } from "mongoose";

export type ActionType =
  | "PRIORITISE_ROTATION"
  | "INCREASE_VISIBILITY"
  | "MARKDOWN_PROPOSAL"
  | "TRANSFER_PROPOSAL"
  | "REQUEST_INSPECTION"
  | "CONTACT_SUPPLIER"
  | "MARK_FOR_REVIEW";

export type ProposalStatus = "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED";

export interface IActionProposal extends Document {
  storeId: mongoose.Types.ObjectId;
  runId: mongoose.Types.ObjectId;
  productId: mongoose.Types.ObjectId;
  batchId: mongoose.Types.ObjectId;
  actionType: ActionType;
  title: string;
  rationale: string;
  evidenceRefs: mongoose.Types.ObjectId[];
  assumptions: string[];
  expectedImpact?: string;
  payload: Record<string, unknown>;
  status: ProposalStatus;
  createdAt: Date;
  updatedAt: Date;
}

const ActionProposalSchema = new Schema<IActionProposal>({
  storeId: { type: Schema.Types.ObjectId, ref: "Store", required: true, index: true },
  runId: { type: Schema.Types.ObjectId, ref: "AgentRun", required: true, index: true },
  productId: { type: Schema.Types.ObjectId, ref: "Product", required: true, index: true },
  batchId: { type: Schema.Types.ObjectId, ref: "Batch", required: true, index: true },
  actionType: {
    type: String,
    enum: [
      "PRIORITISE_ROTATION",
      "INCREASE_VISIBILITY",
      "MARKDOWN_PROPOSAL",
      "TRANSFER_PROPOSAL",
      "REQUEST_INSPECTION",
      "CONTACT_SUPPLIER",
      "MARK_FOR_REVIEW",
    ],
    required: true,
  },
  title: { type: String, required: true, trim: true, maxlength: 200 },
  rationale: { type: String, required: true },
  evidenceRefs: [{ type: Schema.Types.ObjectId }],
  assumptions: { type: [String], default: [] },
  expectedImpact: { type: String },
  payload: { type: Schema.Types.Mixed, required: true },
  status: {
    type: String,
    enum: ["PENDING_APPROVAL", "APPROVED", "REJECTED", "EXECUTED"],
    default: "PENDING_APPROVAL",
    index: true,
  },
}, { timestamps: true });

ActionProposalSchema.index({ storeId: 1, status: 1, createdAt: -1 });

export const ActionProposal = mongoose.model<IActionProposal>("ActionProposal", ActionProposalSchema);
export default ActionProposal;