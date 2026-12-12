import { Router } from "express";
import multer from "multer";
import { z } from "zod";
import { ObjectIdSchema } from "@spoilsense/contracts";
import { AppError, asyncHandler, validateParams } from "../middleware";
import { config } from "../config";

// Import modules
import Store from "../models/Store";
import Batch from "../models/Batch";
import Product from "../models/Product";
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

import { WorkflowOrchestrator, startRun } from "../modules/agent/orchestrator";
import { parseInventoryCsv, parseSalesCsv, parseStorageReadingsCsv } from "../modules/imports/csvParsers";

const router = Router();

/* ============================================================
 * Multer setup for CSV uploads
 * ============================================================ */
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: config.import.maxFileSize },
  fileFilter: (_req, file, cb) => {
    if (file.mimetype === "text/csv" || file.originalname.endsWith(".csv")) {
      cb(null, true);
    } else {
      cb(new AppError(400, "INVALID_FILE_TYPE", "Only CSV files are accepted"));
    }
  },
});

/* ============================================================
 * Health
 * ============================================================ */
router.get("/health", (_req, res) => {
  res.json({ ok: true, version: "1.0.0" });
});

/* ============================================================
 * Stores
 * ============================================================ */
router.get("/stores", asyncHandler(async (_req, res) => {
  const stores = await Store.find().lean();
  res.json({ stores });
}));

router.get("/stores/:id", validateParams(z.object({ id: ObjectIdSchema })), asyncHandler(async (req, res) => {
  const store = await Store.findById(req.params.id).lean();
  if (!store) throw new AppError(404, "STORE_NOT_FOUND", "Store not found");
  res.json({ store });
}));

/* ============================================================
 * Products & Batches
 * ============================================================ */
router.get("/products", asyncHandler(async (req, res) => {
  const { storeId } = req.query;
  if (!storeId) throw new AppError(400, "MISSING_STORE_ID", "storeId query param required");
  const products = await Product.find({ storeId }).limit(1000).lean();
  res.json({ products });
}));

router.get("/batches", asyncHandler(async (req, res) => {
  const { storeId, status, expiryBefore } = req.query;
  if (!storeId) throw new AppError(400, "MISSING_STORE_ID", "storeId query param required");
  const filter: Record<string, unknown> = { storeId };
  if (status) filter.status = status;
  if (expiryBefore) filter.expiryDate = { $lte: new Date(String(expiryBefore)) };
  const batches = await Batch.find(filter)
    .populate("productId", "name category unit sku")
    .sort({ expiryDate: 1 })
    .limit(1000)
    .lean();
  res.json({ batches });
}));

/* ============================================================
 * Imports
 * ============================================================ */
router.post("/imports/inventory", upload.single("file"), asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError(400, "FILE_REQUIRED", "CSV file required (multipart field 'file')");
  const { storeId } = req.body;
  if (!storeId) throw new AppError(400, "MISSING_STORE_ID", "storeId form field required");

  const result = await parseInventoryCsv(req.file.buffer.toString("utf-8"), storeId);
  const record = await Import.create({
    storeId,
    type: "INVENTORY",
    filename: req.file.originalname,
    totalRows: result.totalRows,
    acceptedRows: result.acceptedRows,
    rejectedRows: result.rejectedRows,
    errors: result.errors,
    status: "COMPLETED",
    completedAt: new Date(),
  });
  res.json({ importId: String(record._id), ...result });
}));

router.post("/imports/sales", upload.single("file"), asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError(400, "FILE_REQUIRED", "CSV file required (multipart field 'file')");
  const { storeId } = req.body;
  if (!storeId) throw new AppError(400, "MISSING_STORE_ID", "storeId form field required");

  const result = await parseSalesCsv(req.file.buffer.toString("utf-8"), storeId);
  const record = await Import.create({
    storeId,
    type: "SALES",
    filename: req.file.originalname,
    totalRows: result.totalRows,
    acceptedRows: result.acceptedRows,
    rejectedRows: result.rejectedRows,
    errors: result.errors,
    status: "COMPLETED",
    completedAt: new Date(),
  });
  res.json({ importId: String(record._id), ...result });
}));

router.post("/imports/storage-readings", upload.single("file"), asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError(400, "FILE_REQUIRED", "CSV file required (multipart field 'file')");
  const { storeId } = req.body;
  if (!storeId) throw new AppError(400, "MISSING_STORE_ID", "storeId form field required");

  const result = await parseStorageReadingsCsv(req.file.buffer.toString("utf-8"), storeId);
  const record = await Import.create({
    storeId,
    type: "STORAGE_READINGS",
    filename: req.file.originalname,
    totalRows: result.totalRows,
    acceptedRows: result.acceptedRows,
    rejectedRows: result.rejectedRows,
    errors: result.errors,
    status: "COMPLETED",
    completedAt: new Date(),
  });
  res.json({ importId: String(record._id), ...result });
}));

router.get("/imports/:id", validateParams(z.object({ id: ObjectIdSchema })), asyncHandler(async (req, res) => {
  const record = await Import.findById(req.params.id).lean();
  if (!record) throw new AppError(404, "IMPORT_NOT_FOUND", "Import not found");
  res.json({ import: record });
}));

/* ============================================================
 * Risk Assessments
 * ============================================================ */
router.get("/risk-assessments", asyncHandler(async (req, res) => {
  const { storeId, runId, level } = req.query;
  if (!storeId) throw new AppError(400, "MISSING_STORE_ID", "storeId query param required");
  const filter: Record<string, unknown> = { storeId };
  if (runId) filter.runId = runId;
  if (level) filter.level = level;

  // Latest per batch
  const assessments = await RiskAssessment.aggregate([
    { $match: filter },
    { $sort: { assessedAt: -1 } },
    { $group: { _id: "$batchId", latest: { $first: "$$ROOT" } } },
    { $replaceRoot: { newRoot: "$latest" } },
    { $sort: { score: -1 } },
    { $limit: 200 },
  ]);

  res.json({ assessments });
}));

/* ============================================================
 * Agent Runs
 * ============================================================ */
router.post("/agent-runs", asyncHandler(async (req, res) => {
  const { storeId } = req.body;
  if (!storeId) throw new AppError(400, "MISSING_STORE_ID", "storeId required");
  const run = await startRun(storeId);
  res.json({ runId: String(run._id), status: run.status });
}));

router.post("/agent-runs/:id/execute", validateParams(z.object({ id: ObjectIdSchema })), asyncHandler(async (req, res) => {
  const run = await AgentRun.findById(req.params.id);
  if (!run) throw new AppError(404, "RUN_NOT_FOUND", "Run not found");

  const orchestrator = new WorkflowOrchestrator(String(run._id), String(run.storeId));
  const result = await orchestrator.execute();

  res.json(result);
}));

router.get("/agent-runs/:id", validateParams(z.object({ id: ObjectIdSchema })), asyncHandler(async (req, res) => {
  const run = await AgentRun.findById(req.params.id).lean();
  if (!run) throw new AppError(404, "RUN_NOT_FOUND", "Run not found");
  const steps = await AgentRunStep.find({ runId: req.params.id }).sort({ order: 1 }).lean();
  res.json({ run, steps });
}));

router.post("/agent-runs/:id/retry", validateParams(z.object({ id: ObjectIdSchema })), asyncHandler(async (req, res) => {
  const run = await AgentRun.findById(req.params.id);
  if (!run) throw new AppError(404, "RUN_NOT_FOUND", "Run not found");
  if (run.status !== "FAILED" && run.status !== "CANCELLED") {
    throw new AppError(409, "RUN_NOT_RETRYABLE", `Run status is ${run.status}; only FAILED/CANCELLED runs can be retried`);
  }

  const orchestrator = new WorkflowOrchestrator(String(run._id), String(run.storeId));
  const failedStep = await AgentRunStep.findOne({ runId: run._id, status: "FAILED" }).sort({ order: 1 });
  const result = await orchestrator.execute(failedStep?.stepKey);

  res.json(result);
}));

router.post("/agent-runs/:id/resume", validateParams(z.object({ id: ObjectIdSchema })), asyncHandler(async (req, res) => {
  const run = await AgentRun.findById(req.params.id);
  if (!run) throw new AppError(404, "RUN_NOT_FOUND", "Run not found");
  if (run.status !== "WAITING_APPROVAL") {
    throw new AppError(409, "RUN_NOT_WAITING", `Run status is ${run.status}; only WAITING_APPROVAL runs can be resumed`);
  }

  const orchestrator = new WorkflowOrchestrator(String(run._id), String(run.storeId));
  const result = await orchestrator.resumeAfterApproval();
  res.json(result);
}));

/* ============================================================
 * Proposals & Approvals
 * ============================================================ */
router.get("/proposals", asyncHandler(async (req, res) => {
  const { storeId, runId, status } = req.query;
  if (!storeId) throw new AppError(400, "MISSING_STORE_ID", "storeId query param required");
  const filter: Record<string, unknown> = { storeId };
  if (runId) filter.runId = runId;
  if (status) filter.status = status;
  const proposals = await ActionProposal.find(filter)
    .populate("productId", "name category unit sku")
    .populate("batchId", "batchCode expiryDate quantityAvailable unit")
    .sort({ createdAt: -1 })
    .limit(200)
    .lean();
  res.json({ proposals });
}));

router.post("/proposals/:id/approve", validateParams(z.object({ id: ObjectIdSchema })), asyncHandler(async (req, res) => {
  const proposal = await ActionProposal.findById(req.params.id);
  if (!proposal) throw new AppError(404, "PROPOSAL_NOT_FOUND", "Proposal not found");
  if (proposal.status !== "PENDING_APPROVAL") {
    throw new AppError(409, "PROPOSAL_ALREADY_DECIDED", `Proposal is already ${proposal.status}`);
  }

  const { decision, reason, editedPayload } = req.body as {
    decision: "APPROVE" | "REJECT" | "EDIT";
    reason?: string;
    editedPayload?: Record<string, unknown>;
  };
  if (!["APPROVE", "REJECT", "EDIT"].includes(decision)) {
    throw new AppError(400, "INVALID_DECISION", "decision must be APPROVE, REJECT, or EDIT");
  }

  const approval = await Approval.create({
    storeId: proposal.storeId,
    proposalId: proposal._id,
    decision,
    reason,
    approvedPayload: editedPayload,
    decidedAt: new Date(),
  });

  // Update proposal status
  proposal.status = decision === "REJECT" ? "REJECTED" : "APPROVED";
  if (editedPayload) proposal.payload = { ...proposal.payload, ...editedPayload };
  await proposal.save();

  // Record memory for future runs
  const memoryType = decision === "REJECT" ? "REJECTION_REASON" : "RECOMMENDATION";
  await AgentMemory.create({
    storeId: proposal.storeId,
    memoryType,
    entityRefs: [proposal.productId, proposal.batchId],
    content:
      decision === "REJECT"
        ? `Prior recommendation "${proposal.title}" (${proposal.actionType}) was rejected${reason ? `: ${reason}` : ""}.`
        : `Prior recommendation "${proposal.title}" (${proposal.actionType}) was approved${reason ? `: ${reason}` : ""}.`,
    outcome: decision,
  });

  const auditEvent = await AuditLog.create({
    storeId: proposal.storeId,
    runId: proposal.runId,
    actorType: "USER",
    action: `PROPOSAL_${decision}`,
    targetType: "ACTION_PROPOSAL",
    targetId: proposal._id,
    before: { status: "PENDING_APPROVAL" },
    after: { status: proposal.status, reason },
    result: "SUCCESS",
    createdAt: new Date(),
  });

  // Auto-resume the run if no more pending proposals
  const pendingLeft = await ActionProposal.countDocuments({
    runId: proposal.runId,
    status: "PENDING_APPROVAL",
  });
  if (pendingLeft === 0) {
    const orchestrator = new WorkflowOrchestrator(String(proposal.runId), String(proposal.storeId));
    // Fire and forget; endpoint returns immediately
    orchestrator.resumeAfterApproval().catch((err) => {
      console.error("[RESUME_ERROR]", err);
    });
  }

  res.json({
    proposalId: String(proposal._id),
    status: proposal.status,
    approvalId: String(approval._id),
    auditEventId: String(auditEvent._id),
  });
}));

router.post("/proposals/:id/reject", validateParams(z.object({ id: ObjectIdSchema })), asyncHandler(async (req, res) => {
  req.body = { ...req.body, decision: "REJECT" };
  // Delegate to approve route with decision=REJECT
  const proposal = await ActionProposal.findById(req.params.id);
  if (!proposal) throw new AppError(404, "PROPOSAL_NOT_FOUND", "Proposal not found");
  if (proposal.status !== "PENDING_APPROVAL") {
    throw new AppError(409, "PROPOSAL_ALREADY_DECIDED", `Proposal is already ${proposal.status}`);
  }
  const { reason } = req.body as { reason?: string };

  const approval = await Approval.create({
    storeId: proposal.storeId,
    proposalId: proposal._id,
    decision: "REJECT",
    reason,
    decidedAt: new Date(),
  });

  proposal.status = "REJECTED";
  await proposal.save();

  await AgentMemory.create({
    storeId: proposal.storeId,
    memoryType: "REJECTION_REASON",
    entityRefs: [proposal.productId, proposal.batchId],
    content: `Prior recommendation "${proposal.title}" (${proposal.actionType}) was rejected${reason ? `: ${reason}` : ""}.`,
    outcome: "REJECT",
  });

  const auditEvent = await AuditLog.create({
    storeId: proposal.storeId,
    runId: proposal.runId,
    actorType: "USER",
    action: "PROPOSAL_REJECT",
    targetType: "ACTION_PROPOSAL",
    targetId: proposal._id,
    before: { status: "PENDING_APPROVAL" },
    after: { status: "REJECTED", reason },
    result: "SUCCESS",
    createdAt: new Date(),
  });

  const pendingLeft = await ActionProposal.countDocuments({
    runId: proposal.runId,
    status: "PENDING_APPROVAL",
  });
  if (pendingLeft === 0) {
    const orchestrator = new WorkflowOrchestrator(String(proposal.runId), String(proposal.storeId));
    orchestrator.resumeAfterApproval().catch((err) => console.error("[RESUME_ERROR]", err));
  }

  res.json({
    proposalId: String(proposal._id),
    status: proposal.status,
    approvalId: String(approval._id),
    auditEventId: String(auditEvent._id),
  });
}));

/* ============================================================
 * Reports
 * ============================================================ */
router.get("/reports/:runId", validateParams(z.object({ runId: ObjectIdSchema })), asyncHandler(async (req, res) => {
  const { Report } = await import("../models/Report");
  const report = await Report.findOne({ runId: req.params.runId }).sort({ generatedAt: -1 }).lean();
  if (!report) throw new AppError(404, "REPORT_NOT_FOUND", "Report not found for this run");
  res.json({ report });
}));

/* ============================================================
 * Audit Logs
 * ============================================================ */
router.get("/audit-logs", asyncHandler(async (req, res) => {
  const { storeId, runId } = req.query;
  if (!storeId) throw new AppError(400, "MISSING_STORE_ID", "storeId query param required");
  const filter: Record<string, unknown> = { storeId };
  if (runId) filter.runId = runId;
  const logs = await AuditLog.find(filter).sort({ createdAt: -1 }).limit(500).lean();
  res.json({ logs });
}));

/* ============================================================
 * Memory
 * ============================================================ */
router.get("/memory", asyncHandler(async (req, res) => {
  const { storeId, type } = req.query;
  if (!storeId) throw new AppError(400, "MISSING_STORE_ID", "storeId query param required");
  const filter: Record<string, unknown> = { storeId };
  if (type) filter.memoryType = type;
  const memories = await AgentMemory.find(filter).sort({ createdAt: -1 }).limit(200).lean();
  res.json({ memories });
}));

export default router;