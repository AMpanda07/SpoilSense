import mongoose, { Document, Schema } from "mongoose";

export interface IImportRowError {
  rowIndex: number;
  field: string;
  message: string;
  rawValue?: unknown;
}

export interface IImport extends Omit<Document, "errors"> {
  storeId: mongoose.Types.ObjectId;
  type: "INVENTORY" | "SALES" | "STORAGE_READINGS";
  filename: string;
  totalRows: number;
  acceptedRows: number;
  rejectedRows: number;
  errors: IImportRowError[];
  status: "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";
  createdAt: Date;
  completedAt?: Date;
}

const ImportRowErrorSchema = new Schema({
  rowIndex: { type: Number, required: true },
  field: { type: String, required: true },
  message: { type: String, required: true },
  rawValue: { type: Schema.Types.Mixed },
}, { _id: false });

const ImportSchema = new Schema<IImport>({
  storeId: { type: Schema.Types.ObjectId, ref: "Store", required: true, index: true },
  type: { type: String, enum: ["INVENTORY", "SALES", "STORAGE_READINGS"], required: true },
  filename: { type: String, required: true },
  totalRows: { type: Number, default: 0 },
  acceptedRows: { type: Number, default: 0 },
  rejectedRows: { type: Number, default: 0 },
  errors: { type: [ImportRowErrorSchema], default: [] },
  status: { type: String, enum: ["PENDING", "PROCESSING", "COMPLETED", "FAILED"], default: "PENDING" },
  completedAt: { type: Date },
}, { timestamps: { createdAt: true, updatedAt: false } });

ImportSchema.index({ storeId: 1, createdAt: -1 });

export const Import = mongoose.model<IImport>("Import", ImportSchema);
export default Import;