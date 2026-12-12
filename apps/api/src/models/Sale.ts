import mongoose, { Document, Schema } from "mongoose";

export interface ISale extends Document {
  storeId: mongoose.Types.ObjectId;
  productId: mongoose.Types.ObjectId;
  batchId?: mongoose.Types.ObjectId;
  soldAt: Date;
  quantity: number;
  unit: string;
  netRevenue?: number;
  sourceImportId?: mongoose.Types.ObjectId;
  createdAt: Date;
}

const SaleSchema = new Schema<ISale>({
  storeId: { type: Schema.Types.ObjectId, ref: "Store", required: true, index: true },
  productId: { type: Schema.Types.ObjectId, ref: "Product", required: true, index: true },
  batchId: { type: Schema.Types.ObjectId, ref: "Batch", index: true },
  soldAt: { type: Date, required: true, index: true },
  quantity: { type: Number, required: true, min: 0 },
  unit: { type: String, required: true, trim: true, maxlength: 20 },
  netRevenue: { type: Number },
  sourceImportId: { type: Schema.Types.ObjectId, ref: "Import" },
}, { timestamps: { createdAt: true, updatedAt: false } });

SaleSchema.index({ storeId: 1, soldAt: -1 });
SaleSchema.index({ storeId: 1, productId: 1, soldAt: -1 });

export const Sale = mongoose.model<ISale>("Sale", SaleSchema);
export default Sale;