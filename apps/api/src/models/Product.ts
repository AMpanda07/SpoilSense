import mongoose, { Document, Schema, type SchemaDefinition } from "mongoose";

export interface IProduct extends Document {
  storeId: mongoose.Types.ObjectId;
  sku: string;
  name: string;
  category: string;
  unit: string;
  supplierId?: mongoose.Types.ObjectId;
  storageLocationId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema = new Schema<IProduct>({
  storeId: { type: Schema.Types.ObjectId, ref: "Store", required: true, index: true },
  sku: { type: String, required: true, trim: true, maxlength: 50 },
  name: { type: String, required: true, trim: true, maxlength: 200 },
  category: { type: String, required: true, trim: true, maxlength: 100 },
  unit: { type: String, required: true, trim: true, maxlength: 20 },
  supplierId: { type: Schema.Types.ObjectId, ref: "Supplier" },
  storageLocationId: { type: Schema.Types.ObjectId, ref: "StorageLocation" },
}, { timestamps: true });

ProductSchema.index({ storeId: 1, sku: 1 }, { unique: true });
ProductSchema.index({ storeId: 1, category: 1 });

export const Product = mongoose.model<IProduct>("Product", ProductSchema);
export default Product;