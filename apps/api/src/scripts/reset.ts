import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

// Import models
import Store from "../models/Store";
import Product from "../models/Product";
import Batch from "../models/Batch";
import Sale from "../models/Sale";
import StorageReading from "../models/StorageReading";
import AgentRun from "../models/AgentRun";
import AgentRunStep from "../models/AgentRunStep";
import RiskAssessment from "../models/RiskAssessment";
import ActionProposal from "../models/ActionProposal";
import Approval from "../models/Approval";
import AgentMemory from "../models/AgentMemory";
import AuditLog from "../models/AuditLog";
import Import from "../models/Import";
import Report from "../models/Report";

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/spoilsense";

async function reset() {
  console.log("[RESET] Connecting to MongoDB...");
  await mongoose.connect(MONGO_URI);
  console.log("[RESET] Connected to MongoDB");

  console.log("[RESET] Dropping entire spoilsense database...");
  if (mongoose.connection.db) {
    await mongoose.connection.db.dropDatabase();
  }
  console.log("[RESET] Database dropped successfully");

  await mongoose.disconnect();
  console.log("[RESET] Disconnected from MongoDB");
  process.exit(0);
}

reset().catch((error) => {
  console.error("[RESET] Error:", error);
  mongoose.disconnect().then(() => process.exit(1));
});