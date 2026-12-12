import mongoose, { Document, Schema, type SchemaDefinition } from "mongoose";

export type BatchStatus = "ACTIVE" | "EXPIRED" | "DEPLETED" | "ARCHIVED" | "TRANSFERRED";

export interface IBatch extends Document {
  storeId: mongoose.Types.ObjectId;
  productId: mongoose.Types.ObjectId;
  batchCode: string;
  receivedAt: Date;
  expiryDate?: Date;
  bestBeforeDate?: Date;
  quantityReceived: number;
  quantityAvailable: number;
  unit: string;
  sourceImportId?: mongoose.Types.ObjectId;
  status: BatchStatus;
  createdAt: Date;
  updatedAt: Date;
}

const BatchSchema = new Schema<IBatch>({
  storeId: { type: Schema.Types.ObjectId, ref: "Store", required: true, index: true },
  productId: { type: Schema.Types.ObjectId, ref: "Product", required: true, index: true },
  batchCode: { type: String, required: true, trim: true, maxlength: 100 },
  receivedAt: { type: Date, required: true },
  expiryDate: { type: Date, index: true },
  bestBeforeDate: { type: Date },
  quantityReceived: { type: Number, required: true, min: 0 },
  quantityAvailable: { type: Number, required: true, min: 0 },
  unit: { type: String, required: true, trim: true, maxlength: 20 },
  sourceImportId: { type: Schema.Types.ObjectId, ref: "Import" },
  status: {
    type: String,
    enum: ["ACTIVE", "EXPIRED", "DEPLETED", "ARCHIVED", "TRANSFERRED"],
    default: "ACTIVE",
    index: true,
  },
}, { timestamps: true });

BatchSchema.index({ storeId: 1, batchCode: 1 }, { unique: true });
BatchSchema.index({ storeId: 1, status: 1, expiryDate: 1 });

export const Batch = mongoose.model<IBatch>("Batch", BatchSchema);
export default Batch;