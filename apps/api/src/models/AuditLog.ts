import mongoose, { Document, Schema } from "mongoose";

export interface IAuditLog extends Document {
  storeId: mongoose.Types.ObjectId;
  runId?: mongoose.Types.ObjectId;
  actorType: "SYSTEM" | "USER" | "AGENT" | "LLM";
  actorId?: mongoose.Types.ObjectId;
  action: string;
  targetType: string;
  targetId?: mongoose.Types.ObjectId;
  before?: unknown;
  after?: unknown;
  result: "SUCCESS" | "FAILURE" | "PARTIAL";
  createdAt: Date;
}

const AuditLogSchema = new Schema<IAuditLog>({
  storeId: { type: Schema.Types.ObjectId, ref: "Store", required: true, index: true },
  runId: { type: Schema.Types.ObjectId, ref: "AgentRun", index: true },
  actorType: { type: String, enum: ["SYSTEM", "USER", "AGENT", "LLM"], required: true },
  actorId: { type: Schema.Types.ObjectId, ref: "User" },
  action: { type: String, required: true },
  targetType: { type: String, required: true },
  targetId: { type: Schema.Types.ObjectId },
  before: { type: Schema.Types.Mixed },
  after: { type: Schema.Types.Mixed },
  result: { type: String, enum: ["SUCCESS", "FAILURE", "PARTIAL"], required: true },
  createdAt: { type: Date, required: true, default: Date.now },
}, { timestamps: false });

AuditLogSchema.index({ storeId: 1, createdAt: -1 });
AuditLogSchema.index({ runId: 1, createdAt: 1 });

export const AuditLog = mongoose.model<IAuditLog>("AuditLog", AuditLogSchema);
export default AuditLog;