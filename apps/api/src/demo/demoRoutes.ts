import { Router } from "express";
import multer from "multer";

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

const now = Date.now();
const day = 24 * 60 * 60 * 1000;
const iso = (offsetDays: number) => new Date(now + offsetDays * day).toISOString();

const DEMO_STORE = {
  _id: "default-store",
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
};

const DEMO_PRODUCTS = [
  { _id: "prod-1", storeId: "default-store", sku: "TOM-001", name: "Ripe Tomatoes", category: "fruits-vegetables", unit: "kg", costPrice: 2.5, recommendedPrice: 4.99 },
  { _id: "prod-2", storeId: "default-store", sku: "MLK-001", name: "Organic Milk", category: "dairy", unit: "L", costPrice: 1.2, recommendedPrice: 2.99 },
  { _id: "prod-3", storeId: "default-store", sku: "BRD-001", name: "Whole Wheat Bread", category: "bakery", unit: "loaf", costPrice: 1.8, recommendedPrice: 3.49 },
  { _id: "prod-4", storeId: "default-store", sku: "APL-001", name: "Red Apples", category: "fruits-vegetables", unit: "kg", costPrice: 3.0, recommendedPrice: 5.99 },
  { _id: "prod-5", storeId: "default-store", sku: "CHK-001", name: "Chicken Breast", category: "meat-seafood", unit: "kg", costPrice: 8.5, recommendedPrice: 12.99 },
  { _id: "prod-6", storeId: "default-store", sku: "YOG-001", name: "Greek Yogurt", category: "dairy", unit: "tub", costPrice: 1.9, recommendedPrice: 3.99 },
];

const productById = new Map(DEMO_PRODUCTS.map((p) => [p._id, p]));

const DEMO_BATCHES = [
  {
    _id: "batch-1",
    storeId: "default-store",
    productId: "prod-1",
    product: productById.get("prod-1")!,
    batchCode: "TOM-2026-001",
    receivedAt: iso(-7),
    expiryDate: iso(2),
    bestBeforeDate: iso(2),
    quantityReceived: 20,
    quantityAvailable: 14.5,
    unit: "kg",
    status: "ACTIVE",
  },
  {
    _id: "batch-2",
    storeId: "default-store",
    productId: "prod-2",
    product: productById.get("prod-2")!,
    batchCode: "MLK-2026-001",
    receivedAt: iso(-5),
    expiryDate: iso(3),
    bestBeforeDate: iso(3),
    quantityReceived: 40,
    quantityAvailable: 22,
    unit: "L",
    status: "ACTIVE",
  },
  {
    _id: "batch-3",
    storeId: "default-store",
    productId: "prod-3",
    product: productById.get("prod-3")!,
    batchCode: "BRD-2026-001",
    receivedAt: iso(-2),
    expiryDate: iso(5),
    bestBeforeDate: iso(5),
    quantityReceived: 30,
    quantityAvailable: 12,
    unit: "loaf",
    status: "ACTIVE",
  },
  {
    _id: "batch-4",
    storeId: "default-store",
    productId: "prod-4",
    product: productById.get("prod-4")!,
    batchCode: "APL-2026-001",
    receivedAt: iso(-4),
    expiryDate: iso(14),
    bestBeforeDate: iso(14),
    quantityReceived: 50,
    quantityAvailable: 38,
    unit: "kg",
    status: "ACTIVE",
  },
  {
    _id: "batch-5",
    storeId: "default-store",
    productId: "prod-5",
    product: productById.get("prod-5")!,
    batchCode: "CHK-2026-001",
    receivedAt: iso(-3),
    expiryDate: iso(1),
    bestBeforeDate: iso(1),
    quantityReceived: 15,
    quantityAvailable: 6.5,
    unit: "kg",
    status: "ACTIVE",
  },
  {
    _id: "batch-6",
    storeId: "default-store",
    productId: "prod-6",
    product: productById.get("prod-6")!,
    batchCode: "YOG-2026-001",
    receivedAt: iso(-6),
    expiryDate: iso(6),
    bestBeforeDate: iso(6),
    quantityReceived: 24,
    quantityAvailable: 4,
    unit: "tub",
    status: "ACTIVE",
  },
];

const DEMO_ASSESSMENTS = [
  {
    _id: "risk-1",
    storeId: "default-store",
    runId: "run-1",
    batchId: "batch-5",
    productId: "prod-5",
    product: productById.get("prod-5")!,
    score: 92,
    level: "CRITICAL",
    confidence: "HIGH",
    limitations: [],
    factors: [
      { name: "Expiry Urgency", value: 96, contribution: 33.6 },
      { name: "Stock Cover Mismatch", value: 88, contribution: 22.0 },
      { name: "Storage Excursion", value: 90, contribution: 18.0 },
      { name: "Stock Age", value: 78, contribution: 15.6 },
    ],
    assessedAt: iso(0),
    modelVersion: "demo-risk-v1",
  },
  {
    _id: "risk-2",
    storeId: "default-store",
    runId: "run-1",
    batchId: "batch-1",
    productId: "prod-1",
    product: productById.get("prod-1")!,
    score: 86,
    level: "CRITICAL",
    confidence: "HIGH",
    limitations: [],
    factors: [
      { name: "Expiry Urgency", value: 90, contribution: 31.5 },
      { name: "Stock Cover Mismatch", value: 84, contribution: 21.0 },
      { name: "Stock Age", value: 82, contribution: 16.4 },
      { name: "Storage Excursion", value: 75, contribution: 15.0 },
    ],
    assessedAt: iso(0),
    modelVersion: "demo-risk-v1",
  },
  {
    _id: "risk-3",
    storeId: "default-store",
    runId: "run-1",
    batchId: "batch-2",
    productId: "prod-2",
    product: productById.get("prod-2")!,
    score: 71,
    level: "HIGH",
    confidence: "HIGH",
    limitations: [],
    factors: [
      { name: "Expiry Urgency", value: 76, contribution: 26.6 },
      { name: "Stock Cover Mismatch", value: 72, contribution: 18.0 },
      { name: "Stock Age", value: 65, contribution: 13.0 },
      { name: "Storage Excursion", value: 60, contribution: 12.0 },
    ],
    assessedAt: iso(0),
    modelVersion: "demo-risk-v1",
  },
  {
    _id: "risk-4",
    storeId: "default-store",
    runId: "run-1",
    batchId: "batch-3",
    productId: "prod-3",
    product: productById.get("prod-3")!,
    score: 48,
    level: "MEDIUM",
    confidence: "MEDIUM",
    limitations: ["Limited 7-day sales velocity history"],
    factors: [
      { name: "Expiry Urgency", value: 52, contribution: 18.2 },
      { name: "Stock Cover Mismatch", value: 45, contribution: 11.25 },
      { name: "Stock Age", value: 42, contribution: 8.4 },
      { name: "Storage Excursion", value: 30, contribution: 6.0 },
    ],
    assessedAt: iso(0),
    modelVersion: "demo-risk-v1",
  },
  {
    _id: "risk-5",
    storeId: "default-store",
    runId: "run-1",
    batchId: "batch-4",
    productId: "prod-4",
    product: productById.get("prod-4")!,
    score: 18,
    level: "LOW",
    confidence: "HIGH",
    limitations: [],
    factors: [
      { name: "Expiry Urgency", value: 15, contribution: 5.25 },
      { name: "Stock Cover Mismatch", value: 20, contribution: 5.0 },
      { name: "Stock Age", value: 22, contribution: 4.4 },
      { name: "Storage Excursion", value: 10, contribution: 2.0 },
    ],
    assessedAt: iso(0),
    modelVersion: "demo-risk-v1",
  },
  {
    _id: "risk-6",
    storeId: "default-store",
    runId: "run-1",
    batchId: "batch-6",
    productId: "prod-6",
    product: productById.get("prod-6")!,
    score: null,
    level: "INSUFFICIENT_DATA",
    confidence: "LOW",
    limitations: ["Missing storage sensor readings for Dairy Cooler B"],
    factors: [],
    assessedAt: iso(0),
    modelVersion: "demo-risk-v1",
  },
];

let demoProposals = [
  {
    _id: "prop-1",
    storeId: "default-store",
    runId: "run-1",
    productId: "prod-5",
    batchId: "batch-5",
    product: productById.get("prod-5")!,
    actionType: "REDUCE_PRICE",
    title: "Apply 35% Flash Markdown on Chicken Breast (CHK-2026-001)",
    rationale: "Batch expires in 1 day with 6.5 kg remaining; current daily sell-through is 2.1 kg/day.",
    assumptions: ["35% discount increases daily sell-through by 2.5x", "Cold chain remains below 4°C"],
    expectedImpact: "Saves ~5.5 kg from spoilage and recovers ~$46 in revenue",
    payload: {
      caseSummary: "6.5 kg of Chicken Breast expires tomorrow with a 92/100 critical risk score.",
      possibleCauses: ["Weekend demand dip", "Brief cooler door-open excursion (+2.1°C)"],
      uncertainties: ["Evening foot traffic volume"],
      riskScore: 92,
      riskLevel: "CRITICAL",
      discountPercent: 35,
    },
    status: "PENDING_APPROVAL",
    createdAt: iso(0),
  },
  {
    _id: "prop-2",
    storeId: "default-store",
    runId: "run-1",
    productId: "prod-1",
    batchId: "batch-1",
    product: productById.get("prod-1")!,
    actionType: "REDUCE_PRICE",
    title: "Bundle & Discount Ripe Tomatoes by 25% (TOM-2026-001)",
    rationale: "14.5 kg remaining with 2 days until expiry; front-of-store display + 25% markdown clears stock.",
    assumptions: ["25% markdown clears 7 kg/day", "No bruising on remaining crates"],
    expectedImpact: "Prevents ~10 kg produce waste and recovers ~$37",
    payload: {
      caseSummary: "14.5 kg of Ripe Tomatoes has 2 days left and an 86/100 critical risk score.",
      possibleCauses: ["Over-ordering on Monday delivery", "Produce misting humidity spike"],
      uncertainties: ["Competing promo on canned tomatoes"],
      riskScore: 86,
      riskLevel: "CRITICAL",
      discountPercent: 25,
    },
    status: "PENDING_APPROVAL",
    createdAt: iso(0),
  },
  {
    _id: "prop-3",
    storeId: "default-store",
    runId: "run-1",
    productId: "prod-2",
    batchId: "batch-2",
    product: productById.get("prod-2")!,
    actionType: "RELOCATE",
    title: "Move Organic Milk to Front Eye-Level Shelf (MLK-2026-001)",
    rationale: "22 L expires in 3 days; rotating to front-facing chiller increases visibility without margin loss.",
    assumptions: ["Front-row placement lifts velocity by 30%"],
    expectedImpact: "Clears 18+ L before expiry at full margin",
    payload: {
      caseSummary: "22 L of Organic Milk has 3 days until best-before date (71/100 high risk).",
      possibleCauses: ["Newer batch placed in front of older batch"],
      uncertainties: ["Morning commuter demand"],
      riskScore: 71,
      riskLevel: "HIGH",
    },
    status: "PENDING_APPROVAL",
    createdAt: iso(0),
  },
];

let demoRuns = [
  {
    _id: "run-1",
    storeId: "default-store",
    status: "WAITING_APPROVAL",
    trigger: "MANUAL",
    startedAt: iso(-0.02),
    completedAt: undefined as string | undefined,
    currentStepKey: "await_human_approval",
    summary: "Assessed 6 active batches; generated 3 high-priority action proposals.",
    createdAt: iso(-0.02),
  },
  {
    _id: "run-0",
    storeId: "default-store",
    status: "COMPLETED",
    trigger: "SCHEDULED",
    startedAt: iso(-1),
    completedAt: iso(-0.99),
    currentStepKey: "generate_report",
    summary: "Assessed 5 batches; 2 proposals approved, $84 waste avoided.",
    createdAt: iso(-1),
  },
];

const demoReports: Record<string, unknown> = {
  "run-1": {
    _id: "rep-1",
    runId: "run-1",
    generatedAt: iso(0),
    summary: {
      batchesAssessed: 6,
      proposalsGenerated: 3,
      proposalsApproved: 0,
      proposalsRejected: 0,
      recommendations: [
        { batchId: "batch-5", actionType: "REDUCE_PRICE", rationale: "35% flash markdown on Chicken Breast expiring in 1 day." },
        { batchId: "batch-1", actionType: "REDUCE_PRICE", rationale: "25% markdown on Ripe Tomatoes expiring in 2 days." },
        { batchId: "batch-2", actionType: "RELOCATE", rationale: "Rotate Organic Milk to front eye-level chiller." },
      ],
    },
    metrics: {
      avgRiskScore: 63,
      criticalCount: 2,
      expirationRisk: [
        { category: "meat-seafood", count: 1 },
        { category: "fruits-vegetables", count: 1 },
        { category: "dairy", count: 2 },
        { category: "bakery", count: 1 },
      ],
      wasteAvoided: 128,
    },
  },
  "run-0": {
    _id: "rep-0",
    runId: "run-0",
    generatedAt: iso(-1),
    summary: {
      batchesAssessed: 5,
      proposalsGenerated: 2,
      proposalsApproved: 2,
      proposalsRejected: 0,
      recommendations: [
        { batchId: "batch-3", actionType: "REDUCE_PRICE", rationale: "20% evening markdown on Whole Wheat Bread." },
      ],
    },
    metrics: {
      avgRiskScore: 44,
      criticalCount: 1,
      expirationRisk: [
        { category: "bakery", count: 1 },
        { category: "dairy", count: 1 },
      ],
      wasteAvoided: 84,
    },
  },
};

const demoAuditLogs: Array<Record<string, unknown>> = [
  {
    _id: "audit-1",
    storeId: "default-store",
    runId: "run-1",
    actorType: "SYSTEM",
    action: "RUN_STARTED",
    targetType: "AGENT_RUN",
    targetId: "run-1",
    result: "SUCCESS",
    createdAt: iso(-0.02),
  },
];

const demoMemories: Array<Record<string, unknown>> = [
  {
    _id: "mem-1",
    storeId: "default-store",
    memoryType: "RECOMMENDATION",
    content: "Evening 20% markdown on bakery items cleared 90% of remaining stock before close.",
    outcome: "APPROVE",
    createdAt: iso(-1),
  },
];

router.get("/health", (_req, res) => {
  res.json({ ok: true, version: "1.0.0", mode: "demo" });
});

router.get("/stores", (_req, res) => {
  const expiringSoon = DEMO_BATCHES.filter((b) => {
    const daysLeft = (new Date(b.expiryDate).getTime() - Date.now()) / day;
    return daysLeft <= 3;
  }).length;
  const criticalRisk = DEMO_ASSESSMENTS.filter((a) => a.level === "CRITICAL").length;
  const lowStock = DEMO_BATCHES.filter((b) => b.quantityAvailable <= 5).length;

  res.json({
    stores: [DEMO_STORE],
    totalProducts: DEMO_PRODUCTS.length,
    totalBatches: DEMO_BATCHES.length,
    expiringSoon,
    criticalRisk,
    lowStock,
  });
});

router.get("/stores/:id", (req, res) => {
  if (req.params.id !== DEMO_STORE._id) {
    return res.status(404).json({ error: { code: "STORE_NOT_FOUND", message: "Store not found" } });
  }
  res.json({ store: DEMO_STORE });
});

router.get("/products", (_req, res) => {
  res.json({ products: DEMO_PRODUCTS });
});

router.get("/batches", (req, res) => {
  const { status, expiryBefore } = req.query;
  let batches = [...DEMO_BATCHES];
  if (status) batches = batches.filter((b) => b.status === String(status));
  if (expiryBefore) {
    const cutoff = new Date(String(expiryBefore)).getTime();
    batches = batches.filter((b) => new Date(b.expiryDate).getTime() <= cutoff);
  }
  res.json({ batches });
});

router.get("/batches/:id", (req, res) => {
  const batch = DEMO_BATCHES.find((b) => b._id === req.params.id);
  if (!batch) {
    return res.status(404).json({ error: { code: "BATCH_NOT_FOUND", message: "Batch not found" } });
  }
  res.json({ batch });
});

function handleDemoImport(req: { file?: Express.Multer.File; body?: Record<string, unknown> }, type: string) {
  const rows = req.file ? Math.max(1, req.file.buffer.toString("utf-8").trim().split(/\r?\n/).length - 1) : 1;
  return {
    importId: `imp-${Date.now()}`,
    success: true,
    imported: rows,
    failed: 0,
    totalRows: rows,
    acceptedRows: rows,
    rejectedRows: 0,
    errors: [],
    message: `Demo ${type} import completed (${rows} row${rows === 1 ? "" : "s"}).`,
  };
}

router.post("/imports/inventory", upload.single("file"), (req, res) => {
  res.json(handleDemoImport(req, "inventory"));
});

router.post("/imports/sales", upload.single("file"), (req, res) => {
  res.json(handleDemoImport(req, "sales"));
});

router.post("/imports/storage", upload.single("file"), (req, res) => {
  res.json(handleDemoImport(req, "storage"));
});

router.post("/imports/storage-readings", upload.single("file"), (req, res) => {
  res.json(handleDemoImport(req, "storage readings"));
});

router.get("/risk-assessments", (req, res) => {
  const { level, batchId } = req.query;
  let assessments = [...DEMO_ASSESSMENTS];
  if (level) assessments = assessments.filter((a) => a.level === String(level));
  if (batchId) assessments = assessments.filter((a) => a.batchId === String(batchId));
  res.json({ assessments });
});

router.get("/runs", (_req, res) => {
  res.json({ runs: demoRuns });
});

router.delete("/runs/:id", (req, res) => {
  demoRuns = demoRuns.filter((r) => r._id !== req.params.id);
  res.json({ ok: true });
});

router.get("/agent-runs", (_req, res) => {
  res.json({ runs: demoRuns });
});

router.post("/agent-runs", (_req, res) => {
  const id = `run-${Date.now()}`;
  const newRun = {
    _id: id,
    storeId: "default-store",
    status: "COMPLETED",
    trigger: "MANUAL",
    startedAt: new Date().toISOString(),
    completedAt: new Date().toISOString(),
    currentStepKey: "generate_report",
    summary: "Demo run completed across 6 batches.",
    createdAt: new Date().toISOString(),
  };
  demoRuns = [newRun, ...demoRuns];
  res.json({ runId: id, status: newRun.status });
});

router.get("/agent-runs/:id", (req, res) => {
  const run = demoRuns.find((r) => r._id === req.params.id);
  if (!run) {
    return res.status(404).json({ error: { code: "RUN_NOT_FOUND", message: "Run not found" } });
  }
  res.json({ run, steps: [] });
});

router.post("/agent-runs/:id/execute", (req, res) => {
  const run = demoRuns.find((r) => r._id === req.params.id);
  if (!run) {
    return res.status(404).json({ error: { code: "RUN_NOT_FOUND", message: "Run not found" } });
  }
  run.status = "COMPLETED";
  run.completedAt = new Date().toISOString();
  res.json({ runId: run._id, status: run.status });
});

router.post("/agent-runs/:id/resume", (req, res) => {
  const run = demoRuns.find((r) => r._id === req.params.id);
  if (!run) {
    return res.status(404).json({ error: { code: "RUN_NOT_FOUND", message: "Run not found" } });
  }
  run.status = "COMPLETED";
  run.completedAt = new Date().toISOString();
  res.json({ runId: run._id, status: run.status });
});

router.get("/proposals", (req, res) => {
  const { status, batchId } = req.query;
  let proposals = [...demoProposals];
  if (status) proposals = proposals.filter((p) => p.status === String(status));
  if (batchId) proposals = proposals.filter((p) => p.batchId === String(batchId));
  res.json({ proposals });
});

router.post("/proposals/:id/approve", (req, res) => {
  const proposal = demoProposals.find((p) => p._id === req.params.id);
  if (!proposal) {
    return res.status(404).json({ error: { code: "PROPOSAL_NOT_FOUND", message: "Proposal not found" } });
  }
  const { decision, reason, editedPayload } = (req.body || {}) as {
    decision?: "APPROVE" | "REJECT" | "EDIT";
    reason?: string;
    editedPayload?: Record<string, unknown>;
  };
  const resolvedDecision = decision || (editedPayload ? "EDIT" : "APPROVE");
  proposal.status = resolvedDecision === "REJECT" ? "REJECTED" : "APPROVED";
  if (editedPayload) {
    proposal.payload = { ...proposal.payload, ...editedPayload };
  }

  const auditId = `audit-${Date.now()}`;
  demoAuditLogs.unshift({
    _id: auditId,
    storeId: proposal.storeId,
    runId: proposal.runId,
    actorType: "USER",
    action: `PROPOSAL_${resolvedDecision}`,
    targetType: "ACTION_PROPOSAL",
    targetId: proposal._id,
    after: { status: proposal.status, reason },
    result: "SUCCESS",
    createdAt: new Date().toISOString(),
  });

  res.json({
    proposalId: proposal._id,
    status: proposal.status,
    approvalId: `appr-${Date.now()}`,
    auditEventId: auditId,
  });
});

router.post("/proposals/:id/reject", (req, res) => {
  const proposal = demoProposals.find((p) => p._id === req.params.id);
  if (!proposal) {
    return res.status(404).json({ error: { code: "PROPOSAL_NOT_FOUND", message: "Proposal not found" } });
  }
  const { reason } = (req.body || {}) as { reason?: string };
  proposal.status = "REJECTED";

  const auditId = `audit-${Date.now()}`;
  demoAuditLogs.unshift({
    _id: auditId,
    storeId: proposal.storeId,
    runId: proposal.runId,
    actorType: "USER",
    action: "PROPOSAL_REJECT",
    targetType: "ACTION_PROPOSAL",
    targetId: proposal._id,
    after: { status: "REJECTED", reason },
    result: "SUCCESS",
    createdAt: new Date().toISOString(),
  });

  res.json({
    proposalId: proposal._id,
    status: proposal.status,
    approvalId: `appr-${Date.now()}`,
    auditEventId: auditId,
  });
});

router.get("/reports/:runId", (req, res) => {
  const report = demoReports[req.params.runId];
  if (!report) {
    return res.status(404).json({ error: { code: "REPORT_NOT_FOUND", message: "Report not found for this run" } });
  }
  res.json({ report });
});

router.get("/audit-logs", (_req, res) => {
  res.json({ logs: demoAuditLogs });
});

router.get("/memory", (_req, res) => {
  res.json({ memories: demoMemories });
});

export default router;
