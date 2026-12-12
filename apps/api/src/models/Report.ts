import mongoose, { Document, Schema, type SchemaDefinition } from "mongoose";

export interface IReport extends Document {
  storeId: mongoose.Types.ObjectId;
  runId: mongoose.Types.ObjectId;
  generatedAt: Date;
  topRisks: Array<{
    batchId: mongoose.Types.ObjectId;
    productName: string;
    score: number;
    level: string;
    summary: string;
  }>;
  proposals: Array<{
    proposalId: mongoose.Types.ObjectId;
    actionType: string;
    title: string;
    status: string;
    decision?: string;
  }>;
  unresolvedIssues: Array<{
    description: string;
    severity: "LOW" | "MEDIUM" | "HIGH";
  }>;
  dataQualityWarnings: string[];
  auditSummary: {
    totalSteps: number;
    failedSteps: number;
    retriedSteps: number;
    approvalsGranted: number;
    approvalsRejected: number;
  };
}

const ReportSchema = new Schema<IReport>({
  storeId: { type: Schema.Types.ObjectId, ref: "Store", required: true, index: true },
  runId: { type: Schema.Types.ObjectId, ref: "AgentRun", required: true, index: true },
  generatedAt: { type: Date, required: true },
  topRisks: {
    type: [{
      batchId: { type: Schema.Types.ObjectId },
      productName: { type: String },
      score: { type: Number },
      level: { type: String },
      summary: { type: String },
    }],
    default: [],
  },
  proposals: {
    type: [{
      proposalId: { type: Schema.Types.ObjectId },
      actionType: { type: String },
      title: { type: String },
      status: { type: String },
      decision: { type: String },
    }],
    default: [],
  },
  unresolvedIssues: {
    type: [{
      description: { type: String },
      severity: { type: String, enum: ["LOW", "MEDIUM", "HIGH"] },
    }],
    default: [],
  },
  dataQualityWarnings: { type: [String], default: [] },
  auditSummary: { type: Schema.Types.Mixed, required: true },
} as SchemaDefinition<IReport>, { timestamps: { createdAt: true, updatedAt: false } });

export const Report = mongoose.model<IReport>("Report", ReportSchema);
export default Report;