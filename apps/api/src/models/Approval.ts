import mongoose, { Document, Schema } from "mongoose";

export type ApprovalDecision = "APPROVE" | "REJECT" | "EDIT";

export interface IApproval extends Document {
  storeId: mongoose.Types.ObjectId;
  proposalId: mongoose.Types.ObjectId;
  actorId?: mongoose.Types.ObjectId;
  decision: ApprovalDecision;
  reason?: string;
  approvedPayload?: Record<string, unknown>;
  decidedAt: Date;
}

const ApprovalSchema = new Schema<IApproval>({
  storeId: { type: Schema.Types.ObjectId, ref: "Store", required: true, index: true },
  proposalId: { type: Schema.Types.ObjectId, ref: "ActionProposal", required: true, index: true },
  actorId: { type: Schema.Types.ObjectId, ref: "User" },
  decision: {
    type: String,
    enum: ["APPROVE", "REJECT", "EDIT"],
    required: true,
  },
  reason: { type: String },
  approvedPayload: { type: Schema.Types.Mixed },
  decidedAt: { type: Date, required: true },
}, { timestamps: { createdAt: true, updatedAt: false } });

ApprovalSchema.index({ proposalId: 1, decidedAt: -1 });

export const Approval = mongoose.model<IApproval>("Approval", ApprovalSchema);
export default Approval;