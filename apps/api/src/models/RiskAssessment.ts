import mongoose, { Document, Schema } from "mongoose";

export type RiskLevel = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | "INSUFFICIENT_DATA";

export interface IRiskFactor {
  name: string;
  value: number;
  contribution: number;
  sourceRecordIds: mongoose.Types.ObjectId[];
  explanation?: string;
}

export interface IRiskAssessment extends Document {
  storeId: mongoose.Types.ObjectId;
  runId: mongoose.Types.ObjectId;
  productId: mongoose.Types.ObjectId;
  batchId: mongoose.Types.ObjectId;
  score: number | null;
  level: RiskLevel;
  factors: IRiskFactor[];
  confidence: "HIGH" | "MEDIUM" | "LOW";
  limitations: string[];
  assessedAt: Date;
  modelVersion: string;
}

const RiskFactorSchema = new Schema({
  name: { type: String, required: true },
  value: { type: Number, required: true },
  contribution: { type: Number, required: true },
  sourceRecordIds: [{ type: Schema.Types.ObjectId }],
  explanation: { type: String },
}, { _id: false });

const RiskAssessmentSchema = new Schema<IRiskAssessment>({
  storeId: { type: Schema.Types.ObjectId, ref: "Store", required: true, index: true },
  runId: { type: Schema.Types.ObjectId, ref: "AgentRun", required: true, index: true },
  productId: { type: Schema.Types.ObjectId, ref: "Product", required: true, index: true },
  batchId: { type: Schema.Types.ObjectId, ref: "Batch", required: true, index: true },
  score: { type: Number, nullable: true, min: 0, max: 100 },
  level: {
    type: String,
    enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL", "INSUFFICIENT_DATA"],
    required: true,
  },
  factors: { type: [RiskFactorSchema], default: [] },
  confidence: { type: String, enum: ["HIGH", "MEDIUM", "LOW"], default: "MEDIUM" },
  limitations: { type: [String], default: [] },
  assessedAt: { type: Date, required: true },
  modelVersion: { type: String, default: "1.0" },
}, { timestamps: { createdAt: true, updatedAt: false } });

RiskAssessmentSchema.index({ storeId: 1, runId: 1, batchId: 1 }, { unique: true });
RiskAssessmentSchema.index({ storeId: 1, level: 1, score: -1 });

export const RiskAssessment = mongoose.model<IRiskAssessment>("RiskAssessment", RiskAssessmentSchema);
export default RiskAssessment;