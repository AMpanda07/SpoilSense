import mongoose, { Document, Schema } from "mongoose";

export type StepStatus = "PENDING" | "RUNNING" | "COMPLETED" | "FAILED" | "SKIPPED";

export interface IAgentRunStep extends Document {
  runId: mongoose.Types.ObjectId;
  storeId: mongoose.Types.ObjectId;
  stepKey: string;
  order: number;
  status: StepStatus;
  attempt: number;
  inputSummary?: unknown;
  outputRef?: unknown;
  startedAt?: Date;
  completedAt?: Date;
  errorCode?: string;
  idempotencyKey: string;
  createdAt: Date;
}

const AgentRunStepSchema = new Schema<IAgentRunStep>({
  runId: { type: Schema.Types.ObjectId, ref: "AgentRun", required: true, index: true },
  storeId: { type: Schema.Types.ObjectId, ref: "Store", required: true, index: true },
  stepKey: { type: String, required: true },
  order: { type: Number, required: true },
  status: {
    type: String,
    enum: ["PENDING", "RUNNING", "COMPLETED", "FAILED", "SKIPPED"],
    default: "PENDING",
  },
  attempt: { type: Number, default: 1, min: 1 },
  inputSummary: { type: Schema.Types.Mixed },
  outputRef: { type: Schema.Types.Mixed },
  startedAt: { type: Date },
  completedAt: { type: Date },
  errorCode: { type: String },
  idempotencyKey: { type: String, required: true },
}, { timestamps: { createdAt: true, updatedAt: false } });

AgentRunStepSchema.index({ runId: 1, order: 1 });
AgentRunStepSchema.index({ idempotencyKey: 1 }, { unique: true });

export const AgentRunStep = mongoose.model<IAgentRunStep>("AgentRunStep", AgentRunStepSchema);
export default AgentRunStep;