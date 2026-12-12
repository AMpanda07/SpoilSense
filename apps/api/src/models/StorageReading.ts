import mongoose, { Document, Schema } from "mongoose";

export interface IStorageReading extends Document {
  storeId: mongoose.Types.ObjectId;
  locationId: mongoose.Types.ObjectId;
  recordedAt: Date;
  temperatureC?: number;
  humidityPct?: number;
  source: "MANUAL" | "SENSOR" | "IMPORT" | "SIMULATED";
  qualityStatus: "GOOD" | "QUESTIONABLE" | "BAD" | "MISSING";
  createdAt: Date;
}

const StorageReadingSchema = new Schema<IStorageReading>({
  storeId: { type: Schema.Types.ObjectId, ref: "Store", required: true, index: true },
  locationId: { type: Schema.Types.ObjectId, ref: "StorageLocation", required: true, index: true },
  recordedAt: { type: Date, required: true, index: true },
  temperatureC: { type: Number },
  humidityPct: { type: Number, min: 0, max: 100 },
  source: { type: String, enum: ["MANUAL", "SENSOR", "IMPORT", "SIMULATED"], default: "MANUAL" },
  qualityStatus: { type: String, enum: ["GOOD", "QUESTIONABLE", "BAD", "MISSING"], default: "GOOD" },
}, { timestamps: { createdAt: true, updatedAt: false } });

StorageReadingSchema.index({ storeId: 1, locationId: 1, recordedAt: -1 });

export const StorageReading = mongoose.model<IStorageReading>("StorageReading", StorageReadingSchema);
export default StorageReading;