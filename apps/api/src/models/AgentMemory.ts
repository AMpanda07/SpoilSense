import mongoose, { Document, Schema } from "mongoose";

export type MemoryType =
  | "RECOMMENDATION"
  | "REJECTION_REASON"
  | "THRESHOLD_PREFERENCE"
  | "DATA_QUALITY_ISSUE"
  | "WASTE_RECORD";

export interface IAgentMemory extends Document {
  storeId: mongoose.Types.ObjectId;
  memoryType: MemoryType;
  entityRefs: mongoose.Types.ObjectId[];
  content: string;
  outcome?: string;
  confidence?: number;
  createdAt: Date;
  updatedAt: Date;
  expiresAt?: Date;
}

const AgentMemorySchema = new Schema<IAgentMemory>({
  storeId: { type: Schema.Types.ObjectId, ref: "Store", required: true, index: true },
  memoryType: {
    type: String,
    enum: ["RECOMMENDATION", "REJECTION_REASON", "THRESHOLD_PREFERENCE", "DATA_QUALITY_ISSUE", "WASTE_RECORD"],
    required: true,
  },
  entityRefs: [{ type: Schema.Types.ObjectId }],
  content: { type: String, required: true },
  outcome: { type: String },
  confidence: { type: Number, min: 0, max: 1 },
  expiresAt: { type: Date },
}, { timestamps: true });

AgentMemorySchema.index({ storeId: 1, memoryType: 1, createdAt: -1 });

export const AgentMemory = mongoose.model<IAgentMemory>("AgentMemory", AgentMemorySchema);
export default AgentMemory;