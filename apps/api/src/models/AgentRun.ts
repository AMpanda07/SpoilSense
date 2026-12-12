import mongoose, { Document, Schema } from "mongoose";

export type RunStatus = "QUEUED" | "RUNNING" | "WAITING_APPROVAL" | "COMPLETED" | "FAILED" | "CANCELLED";

export interface IAgentRun extends Document {
  storeId: mongoose.Types.ObjectId;
  status: RunStatus;
  trigger: "MANUAL" | "SCHEDULED" | "RETRY";
  currentStepKey?: string;
  startedAt?: Date;
  completedAt?: Date;
  summary?: string;
  errorSummary?: string;
  createdBy?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const AgentRunSchema = new Schema<IAgentRun>({
  storeId: { type: Schema.Types.ObjectId, ref: "Store", required: true, index: true },
  status: {
    type: String,
    enum: ["QUEUED", "RUNNING", "WAITING_APPROVAL", "COMPLETED", "FAILED", "CANCELLED"],
    default: "QUEUED",
    index: true,
  },
  trigger: { type: String, enum: ["MANUAL", "SCHEDULED", "RETRY"], default: "MANUAL" },
  currentStepKey: { type: String },
  startedAt: { type: Date },
  completedAt: { type: Date },
  summary: { type: String },
  errorSummary: { type: String },
  createdBy: { type: Schema.Types.ObjectId, ref: "User" },
}, { timestamps: true });

AgentRunSchema.index({ storeId: 1, createdAt: -1 });

export const AgentRun = mongoose.model<IAgentRun>("AgentRun", AgentRunSchema);
export default AgentRun;