import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "path";
import fs from "fs";

// __dirname for CommonJS
const __dirname = path.dirname(__filename);

// Load env
dotenv.config();

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/spoilsense";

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

async function seed() {
  console.log("[SEED] Connecting to MongoDB...");
  await mongoose.connect(MONGO_URI);
  console.log("[SEED] Connected to MongoDB");

  // Delete all data
  console.log("[SEED] Clearing existing data...");
  await Promise.all([
    Store.deleteMany({}),
    Product.deleteMany({}),
    Batch.deleteMany({}),
    Sale.deleteMany({}),
    StorageReading.deleteMany({}),
    AgentRun.deleteMany({}),
    AgentRunStep.deleteMany({}),
    RiskAssessment.deleteMany({}),
    ActionProposal.deleteMany({}),
    Approval.deleteMany({}),
    AgentMemory.deleteMany({}),
    AuditLog.deleteMany({}),
    Import.deleteMany({}),
    Report.deleteMany({}),
  ]);
  console.log("[SEED] Cleared all collections");

  // Create store
  console.log("[SEED] Creating store...");
  const store = await Store.create({
    name: "Sample Grocery Store",
    address: "123 Main Street, Downtown",
    contactInfo: {
      manager: "John Smith",
      phone: "+1-555-0123",
      email: "manager@samplegrocery.com",
    },
    riskConfig: {
      weights: {
        expiryUrgency: 0.35,
        stockCoverMismatch: 0.25,
        stockAge: 0.2,
        storageExcursion: 0.2,
      },
    },
  });

  // Create products
  console.log("[SEED] Creating products...");
  const tomatoes = await Product.create({
    storeId: store._id,
    sku: "TOM-001",
    name: "Ripe Tomatoes",
    category: "fruits-vegetables",
    unit: "kg",
    costPrice: 2.5,
    recommendedPrice: 4.99,
  });

  const milk = await Product.create({
    storeId: store._id,
    sku: "MLK-001",
    name: "Organic Milk",
    category: "dairy",
    unit: "L",
    costPrice: 1.2,
    recommendedPrice: 2.99,
  });

  const bread = await Product.create({
    storeId: store._id,
    sku: "BRD-001",
    name: "Whole Wheat Bread",
    category: "bakery",
    unit: "loaf",
    costPrice: 1.8,
    recommendedPrice: 3.49,
  });

  const apple = await Product.create({
    storeId: store._id,
    sku: "APL-001",
    name: "Red Apples",
    category: "fruits-vegetables",
    unit: "kg",
    costPrice: 3.0,
    recommendedPrice: 5.99,
  });

  const chicken = await Product.create({
    storeId: store._id,
    sku: "CHK-001",
    name: "Chicken Breast",
    category: "meat-seafood",
    unit: "kg",
    costPrice: 8.5,
    recommendedPrice: 12.99,
  });

  // Create batches - one critical expiry case
  console.log("[SEED] Creating batches...");
  const now = new Date();
  const oneDay = 24 * 60 * 60 * 1000;

  // Critical: Tomatoes expiring soon
  await Batch.create({
    storeId: store._id,
    productId: tomatoes._id,
    batchCode: "TOM-2026-001",
    receivedAt: new Date(now.getTime() - 7 * oneDay),
    expiryDate: new Date(now.getTime() + 3 * oneDay),
    bestBeforeDate: new Date(now.getTime() + 3 * oneDay),
    quantityReceived: 10,
    quantityAvailable: 8.5,
    unit: "kg",
    status: "ACTIVE",
  });

  // High risk: Milk nearing expiry
  await Batch.create({
    storeId: store._id,
    productId: milk._id,
    batchCode: "MLK-2026-001",
    receivedAt: new Date(now.getTime() - 2 * oneDay),
    expiryDate: new Date(now.getTime() + 2 * oneDay),
    bestBeforeDate: new Date(now.getTime() + 2 * oneDay),
    quantityReceived: 5,
    quantityAvailable: 2.0,
    unit: "L",
    status: "ACTIVE",
  });

  // Medium risk: Bread past best before
  await Batch.create({
    storeId: store._id,
    productId: bread._id,
    batchCode: "BRD-2026-001",
    receivedAt: new Date(now.getTime() - 5 * oneDay),
    bestBeforeDate: new Date(now.getTime() - 1 * oneDay),
    quantityReceived: 12,
    quantityAvailable: 4,
    unit: "loaf",
    status: "ACTIVE",
  });

  // Low risk: Apples with good stock
  await Batch.create({
    storeId: store._id,
    productId: apple._id,
    batchCode: "APL-2026-001",
    receivedAt: new Date(now.getTime() - 2 * oneDay),
    expiryDate: new Date(now.getTime() + 20 * oneDay),
    bestBeforeDate: new Date(now.getTime() + 20 * oneDay),
    quantityReceived: 15,
    quantityAvailable: 10,
    unit: "kg",
    status: "ACTIVE",
  });

  // Normal: Chicken with good expiry
  await Batch.create({
    storeId: store._id,
    productId: chicken._id,
    batchCode: "CHK-2026-001",
    receivedAt: new Date(now.getTime() - 1 * oneDay),
    expiryDate: new Date(now.getTime() + 5 * oneDay),
    bestBeforeDate: new Date(now.getTime() + 5 * oneDay),
    quantityReceived: 8,
    quantityAvailable: 6,
    unit: "kg",
    status: "ACTIVE",
  });

  // Create sales data for velocity calculation
  console.log("[SEED] Creating sales data...");
  const yesterday = new Date(now.getTime() - oneDay);
  const twoDaysAgo = new Date(now.getTime() - 2 * oneDay);
  const threeDaysAgo = new Date(now.getTime() - 3 * oneDay);

  // Sales for tomatoes (high velocity)
  await Sale.create([
    { storeId: store._id, productId: tomatoes._id, soldAt: yesterday, quantity: 3, unit: "kg", netRevenue: 14.97 },
    { storeId: store._id, productId: tomatoes._id, soldAt: twoDaysAgo, quantity: 2.5, unit: "kg", netRevenue: 12.48 },
    { storeId: store._id, productId: tomatoes._id, soldAt: threeDaysAgo, quantity: 4, unit: "kg", netRevenue: 19.96 },
  ]);

  // Sales for milk (low velocity)
  await Sale.create([
    { storeId: store._id, productId: milk._id, soldAt: yesterday, quantity: 0.5, unit: "L", netRevenue: 1.50 },
    { storeId: store._id, productId: milk._id, soldAt: twoDaysAgo, quantity: 0, unit: "L", netRevenue: 0 },
  ]);

  // Create storage readings (with some excursions)
  console.log("[SEED] Creating storage readings...");
  await StorageReading.create([
    {
      storeId: store._id,
      locationId: new mongoose.Types.ObjectId(),
      recordedAt: new Date(now.getTime() - 2 * oneDay),
      temperatureC: 4.5,
      humidityPct: 85,
      source: "MANUAL",
      qualityStatus: "GOOD",
    },
    // Temperature excursion
    {
      storeId: store._id,
      locationId: new mongoose.Types.ObjectId(),
      recordedAt: new Date(now.getTime() - oneDay),
      temperatureC: 8.5,
      humidityPct: 82,
      source: "MANUAL",
      qualityStatus: "EXCURSION",
    },
  ]);

  // Create rejected proposal memory for the "investigate_case" step
  console.log("[SEED] Creating agent memory...");
  await AgentMemory.create({
    storeId: store._id,
    memoryType: "REJECTION_REASON",
    entityRefs: [tomatoes._id.toString(), "TOM-2026-001"],
    content: "Prior recommendation to 'dispose' tomatoes was rejected: customer requested markdown pricing instead",
    outcome: "REJECT",
  });

  console.log("[SEED] Seed data created successfully!");
  console.log(`Store: ${store.name}`);
  console.log(`Products: ${await Product.countDocuments({ storeId: store._id })}`);
  console.log(`Batches: ${await Batch.countDocuments({ storeId: store._id })}`);

  await mongoose.disconnect();
  console.log("[SEED] Disconnected from MongoDB");
  process.exit(0);
}

seed().catch((error) => {
  console.error("[SEED] Error:", error);
  mongoose.disconnect().then(() => process.exit(1));
});