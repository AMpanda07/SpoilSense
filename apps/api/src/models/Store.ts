import mongoose, { Document, Schema } from "mongoose";
import { RiskWeightsSchema, StoreConfigSchema } from "@spoilsense/contracts";
import { z } from "zod";

export interface IStore extends Document {
  name: string;
  timezone: string;
  riskConfig: z.infer<typeof StoreConfigSchema>;
  createdAt: Date;
  updatedAt: Date;
}

const RiskWeightsSchemaMongoose = new Schema({
  expiry: { type: Number, required: true, min: 0, max: 1 },
  stockCover: { type: Number, required: true, min: 0, max: 1 },
  stockAge: { type: Number, required: true, min: 0, max: 1 },
  storage: { type: Number, required: true, min: 0, max: 1 },
}, { _id: false });

const StoreConfigSchemaMongoose = new Schema({
  expiryWindowDaysByCategory: { type: Map, of: Number, default: {} },
  stockCoverTargetDaysByCategory: { type: Map, of: Number, default: {} },
  weights: { type: RiskWeightsSchemaMongoose, required: true },
}, { _id: false });

const StoreSchema = new Schema<IStore>({
  name: { type: String, required: true, trim: true, maxlength: 100 },
  timezone: { type: String, default: "UTC" },
  riskConfig: { type: StoreConfigSchemaMongoose, required: true },
}, { timestamps: true });

export const Store = mongoose.model<IStore>("Store", StoreSchema);
export default Store;