import { z } from "zod";

/* ============================================================
 * Base primitives
 * ============================================================ */
export const ObjectIdSchema = z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid ObjectId");
export const ISODateSchema = z.string().datetime({ offset: true });
export const RiskLevelSchema = z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL", "INSUFFICIENT_DATA"]);
export const ConfidenceSchema = z.enum(["HIGH", "MEDIUM", "LOW"]);
export const RunStatusSchema = z.enum(["QUEUED", "RUNNING", "WAITING_APPROVAL", "COMPLETED", "FAILED", "CANCELLED"]);
export const StepStatusSchema = z.enum(["PENDING", "RUNNING", "COMPLETED", "FAILED", "SKIPPED"]);
export const ApprovalDecisionSchema = z.enum(["APPROVE", "REJECT", "EDIT"]);
export const ProposalStatusSchema = z.enum(["PENDING_APPROVAL", "APPROVED", "REJECTED", "EXECUTED"]);
export const ActionTypeSchema = z.enum([
  "PRIORITISE_ROTATION",
  "INCREASE_VISIBILITY",
  "MARKDOWN_PROPOSAL",
  "TRANSFER_PROPOSAL",
  "REQUEST_INSPECTION",
  "CONTACT_SUPPLIER",
  "MARK_FOR_REVIEW"
]);

/* ============================================================
 * Store & configuration
 * ============================================================ */
export const RiskWeightsSchema = z.object({
  expiry: z.number().min(0).max(1),
  stockCover: z.number().min(0).max(1),
  stockAge: z.number().min(0).max(1),
  storage: z.number().min(0).max(1),
}).refine((w) => Math.abs(w.expiry + w.stockCover + w.stockAge + w.storage - 1) < 0.001, {
  message: "Weights must sum to 1",
});

export const StoreConfigSchema = z.object({
  expiryWindowDaysByCategory: z.record(z.string(), z.number().int().positive()),
  stockCoverTargetDaysByCategory: z.record(z.string(), z.number().int().positive()),
  weights: RiskWeightsSchema,
});

export const StoreSchema = z.object({
  _id: ObjectIdSchema.optional(),
  name: z.string().min(1).max(100),
  timezone: z.string().default("UTC"),
  riskConfig: StoreConfigSchema,
  createdAt: ISODateSchema.optional(),
  updatedAt: ISODateSchema.optional(),
});

export type Store = z.infer<typeof StoreSchema>;
export type StoreConfig = z.infer<typeof StoreConfigSchema>;
export type RiskWeights = z.infer<typeof RiskWeightsSchema>;

/* ============================================================
 * Products & Batches
 * ============================================================ */
export const ProductSchema = z.object({
  _id: ObjectIdSchema.optional(),
  storeId: ObjectIdSchema,
  sku: z.string().min(1).max(50),
  name: z.string().min(1).max(200),
  category: z.string().min(1).max(100),
  unit: z.string().min(1).max(20),
  supplierId: ObjectIdSchema.optional(),
  storageLocationId: ObjectIdSchema.optional(),
  createdAt: ISODateSchema.optional(),
  updatedAt: ISODateSchema.optional(),
});

export const BatchSchema = z.object({
  _id: ObjectIdSchema.optional(),
  storeId: ObjectIdSchema,
  productId: ObjectIdSchema,
  batchCode: z.string().min(1).max(100),
  receivedAt: ISODateSchema,
  expiryDate: ISODateSchema.optional(),
  bestBeforeDate: ISODateSchema.optional(),
  quantityReceived: z.number().positive(),
  quantityAvailable: z.number().nonnegative(),
  unit: z.string().min(1).max(20),
  sourceImportId: ObjectIdSchema.optional(),
  status: z.enum(["ACTIVE", "EXPIRED", "DEPLETED", "ARCHIVED", "TRANSFERRED"]).default("ACTIVE"),
  createdAt: ISODateSchema.optional(),
  updatedAt: ISODateSchema.optional(),
});

export type Product = z.infer<typeof ProductSchema>;
export type Batch = z.infer<typeof BatchSchema>;

/* ============================================================
 * Sales
 * ============================================================ */
export const SaleSchema = z.object({
  _id: ObjectIdSchema.optional(),
  storeId: ObjectIdSchema,
  productId: ObjectIdSchema,
  batchId: ObjectIdSchema.optional(),
  soldAt: ISODateSchema,
  quantity: z.number().positive(),
  unit: z.string().min(1).max(20),
  netRevenue: z.number().optional(),
  sourceImportId: ObjectIdSchema.optional(),
  createdAt: ISODateSchema.optional(),
});

export type Sale = z.infer<typeof SaleSchema>;

/* ============================================================
 * Storage readings
 * ============================================================ */
export const StorageReadingSchema = z.object({
  _id: ObjectIdSchema.optional(),
  storeId: ObjectIdSchema,
  locationId: ObjectIdSchema,
  recordedAt: ISODateSchema,
  temperatureC: z.number().optional(),
  humidityPct: z.number().min(0).max(100).optional(),
  source: z.enum(["MANUAL", "SENSOR", "IMPORT", "SIMULATED"]).default("MANUAL"),
  qualityStatus: z.enum(["GOOD", "QUESTIONABLE", "BAD", "MISSING"]).default("GOOD"),
  createdAt: ISODateSchema.optional(),
});

export type StorageReading = z.infer<typeof StorageReadingSchema>;

/* ============================================================
 * Imports
 * ============================================================ */
export const ImportTypeSchema = z.enum(["INVENTORY", "SALES", "STORAGE_READINGS"]);

export const ImportRowErrorSchema = z.object({
  rowIndex: z.number().int().nonnegative(),
  field: z.string(),
  message: z.string(),
  rawValue: z.unknown().optional(),
});

export const ImportSummarySchema = z.object({
  _id: ObjectIdSchema.optional(),
  storeId: ObjectIdSchema,
  type: ImportTypeSchema,
  filename: z.string(),
  totalRows: z.number().int().nonnegative(),
  acceptedRows: z.number().int().nonnegative(),
  rejectedRows: z.number().int().nonnegative(),
  errors: z.array(ImportRowErrorSchema),
  status: z.enum(["PENDING", "PROCESSING", "COMPLETED", "FAILED"]),
  createdAt: ISODateSchema.optional(),
  completedAt: ISODateSchema.optional(),
});

export type ImportSummary = z.infer<typeof ImportSummarySchema>;
export type ImportRowError = z.infer<typeof ImportRowErrorSchema>;

/* ============================================================
 * Risk Engine
 * ============================================================ */
export const RiskFactorSchema = z.object({
  name: z.string(),
  value: z.number(),
  contribution: z.number(),
  sourceRecordIds: z.array(ObjectIdSchema),
  explanation: z.string().optional(),
});

export const RiskAssessmentSchema = z.object({
  _id: ObjectIdSchema.optional(),
  storeId: ObjectIdSchema,
  runId: ObjectIdSchema,
  productId: ObjectIdSchema,
  batchId: ObjectIdSchema,
  score: z.number().nullable(),
  level: RiskLevelSchema,
  factors: z.array(RiskFactorSchema),
  confidence: ConfidenceSchema,
  limitations: z.array(z.string()),
  assessedAt: ISODateSchema,
  modelVersion: z.string().default("1.0"),
});

export type RiskAssessment = z.infer<typeof RiskAssessmentSchema>;
export type RiskFactor = z.infer<typeof RiskFactorSchema>;

/* ============================================================
 * Agent Runs & Steps
 * ============================================================ */
export const AgentRunStepSchema = z.object({
  _id: ObjectIdSchema.optional(),
  runId: ObjectIdSchema,
  storeId: ObjectIdSchema,
  stepKey: z.string(),
  order: z.number().int().nonnegative(),
  status: StepStatusSchema,
  attempt: z.number().int().positive().default(1),
  inputSummary: z.unknown().optional(),
  outputRef: z.unknown().optional(),
  startedAt: ISODateSchema.optional(),
  completedAt: ISODateSchema.optional(),
  errorCode: z.string().optional(),
  idempotencyKey: z.string(),
});

export const AgentRunSchema = z.object({
  _id: ObjectIdSchema.optional(),
  storeId: ObjectIdSchema,
  status: RunStatusSchema,
  trigger: z.enum(["MANUAL", "SCHEDULED", "RETRY"]).default("MANUAL"),
  currentStepKey: z.string().optional(),
  startedAt: ISODateSchema.optional(),
  completedAt: ISODateSchema.optional(),
  summary: z.string().optional(),
  errorSummary: z.string().optional(),
  createdBy: ObjectIdSchema.optional(),
  createdAt: ISODateSchema.optional(),
  updatedAt: ISODateSchema.optional(),
});

export type AgentRun = z.infer<typeof AgentRunSchema>;
export type AgentRunStep = z.infer<typeof AgentRunStepSchema>;

/* ============================================================
 * Action Proposals & Approvals
 * ============================================================ */
export const ActionProposalSchema = z.object({
  _id: ObjectIdSchema.optional(),
  storeId: ObjectIdSchema,
  runId: ObjectIdSchema,
  productId: ObjectIdSchema,
  batchId: ObjectIdSchema,
  actionType: ActionTypeSchema,
  title: z.string().min(1).max(200),
  rationale: z.string(),
  evidenceRefs: z.array(ObjectIdSchema),
  assumptions: z.array(z.string()),
  expectedImpact: z.string().optional(),
  payload: z.record(z.unknown()),
  status: ProposalStatusSchema.default("PENDING_APPROVAL"),
  createdAt: ISODateSchema.optional(),
  updatedAt: ISODateSchema.optional(),
});

export const ApprovalSchema = z.object({
  _id: ObjectIdSchema.optional(),
  storeId: ObjectIdSchema,
  proposalId: ObjectIdSchema,
  actorId: ObjectIdSchema.optional(),
  decision: ApprovalDecisionSchema,
  reason: z.string().optional(),
  approvedPayload: z.record(z.unknown()).optional(),
  decidedAt: ISODateSchema,
});

export type ActionProposal = z.infer<typeof ActionProposalSchema>;
export type Approval = z.infer<typeof ApprovalSchema>;

/* ============================================================
 * Memory
 * ============================================================ */
export const AgentMemorySchema = z.object({
  _id: ObjectIdSchema.optional(),
  storeId: ObjectIdSchema,
  memoryType: z.enum(["RECOMMENDATION", "REJECTION_REASON", "THRESHOLD_PREFERENCE", "DATA_QUALITY_ISSUE", "WASTE_RECORD"]),
  entityRefs: z.array(ObjectIdSchema),
  content: z.string(),
  outcome: z.string().optional(),
  confidence: z.number().min(0).max(1).optional(),
  createdAt: ISODateSchema.optional(),
  updatedAt: ISODateSchema.optional(),
  expiresAt: ISODateSchema.optional(),
});

export type AgentMemory = z.infer<typeof AgentMemorySchema>;

/* ============================================================
 * Audit
 * ============================================================ */
export const AuditLogSchema = z.object({
  _id: ObjectIdSchema.optional(),
  storeId: ObjectIdSchema,
  runId: ObjectIdSchema.optional(),
  actorType: z.enum(["SYSTEM", "USER", "AGENT", "LLM"]),
  actorId: ObjectIdSchema.optional(),
  action: z.string(),
  targetType: z.string(),
  targetId: ObjectIdSchema.optional(),
  before: z.unknown().optional(),
  after: z.unknown().optional(),
  result: z.enum(["SUCCESS", "FAILURE", "PARTIAL"]),
  createdAt: ISODateSchema,
});

export type AuditLog = z.infer<typeof AuditLogSchema>;

/* ============================================================
 * Reports
 * ============================================================ */
export const ReportSchema = z.object({
  _id: ObjectIdSchema.optional(),
  storeId: ObjectIdSchema,
  runId: ObjectIdSchema,
  generatedAt: ISODateSchema,
  topRisks: z.array(z.object({
    batchId: ObjectIdSchema,
    productName: z.string(),
    score: z.number(),
    level: RiskLevelSchema,
    summary: z.string(),
  })),
  proposals: z.array(z.object({
    proposalId: ObjectIdSchema,
    actionType: ActionTypeSchema,
    title: z.string(),
    status: ProposalStatusSchema,
    decision: ApprovalDecisionSchema.optional(),
  })),
  unresolvedIssues: z.array(z.object({
    description: z.string(),
    severity: z.enum(["LOW", "MEDIUM", "HIGH"]),
  })),
  dataQualityWarnings: z.array(z.string()),
  auditSummary: z.object({
    totalSteps: z.number(),
    failedSteps: z.number(),
    retriedSteps: z.number(),
    approvalsGranted: z.number(),
    approvalsRejected: z.number(),
  }),
});

export type Report = z.infer<typeof ReportSchema>;

/* ============================================================
 * API Request/Response shapes
 * ============================================================ */
export const ImportPreviewResponseSchema = z.object({
  importId: ObjectIdSchema,
  headers: z.array(z.string()),
  sampleRows: z.array(z.record(z.string())),
  totalRows: z.number().int(),
  detectedMapping: z.record(z.string()).optional(),
});

export const StartRunRequestSchema = z.object({
  storeId: ObjectIdSchema,
  trigger: z.enum(["MANUAL", "SCHEDULED", "RETRY"]).default("MANUAL"),
});

export const StartRunResponseSchema = z.object({
  runId: ObjectIdSchema,
  status: RunStatusSchema,
});

export const RunStatusResponseSchema = z.object({
  run: AgentRunSchema,
  steps: z.array(AgentRunStepSchema),
});

export const ProposalListResponseSchema = z.object({
  proposals: z.array(ActionProposalSchema),
});

export const ApproveRequestSchema = z.object({
  decision: ApprovalDecisionSchema,
  reason: z.string().optional(),
  editedPayload: z.record(z.unknown()).optional(),
});

export const ApproveResponseSchema = z.object({
  proposal: ActionProposalSchema,
  approval: ApprovalSchema,
  auditEvent: AuditLogSchema,
});

export const ReportResponseSchema = z.object({
  report: ReportSchema,
});

/* ============================================================
 * Tool Contracts (for agent)
 * ============================================================ */
export const GetInventoryBatchesInputSchema = z.object({
  storeId: ObjectIdSchema,
  filters: z.object({
    productIds: z.array(ObjectIdSchema).optional(),
    statuses: z.array(z.enum(["ACTIVE", "EXPIRED", "DEPLETED", "ARCHIVED", "TRANSFERRED"])).optional(),
    expiryBefore: ISODateSchema.optional(),
  }).optional(),
});

export const GetInventoryBatchesOutputSchema = z.object({
  batches: z.array(BatchSchema.extend({ product: ProductSchema.optional() })),
});

export const GetSalesVelocityInputSchema = z.object({
  storeId: ObjectIdSchema,
  productIds: z.array(ObjectIdSchema),
  windowDays: z.number().int().positive().default(30),
});

export const GetSalesVelocityOutputSchema = z.object({
  velocities: z.array(z.object({
    productId: ObjectIdSchema,
    avgDailySales: z.number().nonnegative(),
    sampleSize: z.number().int().nonnegative(),
    windowDays: z.number().int().positive(),
    hasZeroSales: z.boolean(),
  })),
});

export const GetStorageReadingsInputSchema = z.object({
  storeId: ObjectIdSchema,
  locationIds: z.array(ObjectIdSchema).optional(),
  timeRange: z.object({
    from: ISODateSchema,
    to: ISODateSchema,
  }).optional(),
});

export const GetStorageReadingsOutputSchema = z.object({
  readings: z.array(StorageReadingSchema),
  coverage: z.object({
    locationsWithData: z.number().int(),
    totalLocations: z.number().int(),
    gapHours: z.number().nonnegative(),
  }),
});

export const CalculateBatchRiskInputSchema = z.object({
  batchId: ObjectIdSchema,
  factorConfig: z.object({
    expiryWindowDays: z.number().int().positive().optional(),
    stockCoverTargetDays: z.number().int().positive().optional(),
    weights: RiskWeightsSchema,
  }).optional(),
});

export const CalculateBatchRiskOutputSchema = z.object({
  assessment: RiskAssessmentSchema,
});

export const GetPriorDecisionsInputSchema = z.object({
  storeId: ObjectIdSchema,
  productId: ObjectIdSchema.optional(),
  batchId: ObjectIdSchema.optional(),
  limit: z.number().int().positive().default(10),
});

export const GetPriorDecisionsOutputSchema = z.object({
  decisions: z.array(z.object({
    proposal: ActionProposalSchema,
    approval: ApprovalSchema.optional(),
    memory: AgentMemorySchema.optional(),
  })),
});

export const CreateActionProposalInputSchema = z.object({
  storeId: ObjectIdSchema,
  runId: ObjectIdSchema,
  productId: ObjectIdSchema,
  batchId: ObjectIdSchema,
  actionType: ActionTypeSchema,
  title: z.string(),
  rationale: z.string(),
  evidenceRefs: z.array(ObjectIdSchema),
  assumptions: z.array(z.string()),
  expectedImpact: z.string().optional(),
  payload: z.record(z.unknown()),
});

export const CreateActionProposalOutputSchema = z.object({
  proposal: ActionProposalSchema,
});

export const SubmitForApprovalInputSchema = z.object({
  proposalId: ObjectIdSchema,
});

export const SubmitForApprovalOutputSchema = z.object({
  proposal: ActionProposalSchema,
});

export const RecordApprovedActionInputSchema = z.object({
  proposalId: ObjectIdSchema,
  approvalId: ObjectIdSchema,
  idempotencyKey: z.string(),
});

export const RecordApprovedActionOutputSchema = z.object({
  actionRecord: z.object({
    proposalId: ObjectIdSchema,
    executedAt: ISODateSchema,
    result: z.enum(["SUCCESS", "FAILURE"]),
  }),
  auditEvent: AuditLogSchema,
});

export const BuildRunReportInputSchema = z.object({
  runId: ObjectIdSchema,
});

export const BuildRunReportOutputSchema = z.object({
  report: ReportSchema,
});

/* Type exports */
export type RiskLevel = z.infer<typeof RiskLevelSchema>;
export type Confidence = z.infer<typeof ConfidenceSchema>;
export type ApprovalDecision = z.infer<typeof ApprovalDecisionSchema>;
export type ProposalStatus = z.infer<typeof ProposalStatusSchema>;
export type ActionType = z.infer<typeof ActionTypeSchema>;

/* Type exports for tool contracts */
export type GetInventoryBatchesInput = z.infer<typeof GetInventoryBatchesInputSchema>;
export type GetInventoryBatchesOutput = z.infer<typeof GetInventoryBatchesOutputSchema>;
export type GetSalesVelocityInput = z.infer<typeof GetSalesVelocityInputSchema>;
export type GetSalesVelocityOutput = z.infer<typeof GetSalesVelocityOutputSchema>;
export type GetStorageReadingsInput = z.infer<typeof GetStorageReadingsInputSchema>;
export type GetStorageReadingsOutput = z.infer<typeof GetStorageReadingsOutputSchema>;
export type CalculateBatchRiskInput = z.infer<typeof CalculateBatchRiskInputSchema>;
export type CalculateBatchRiskOutput = z.infer<typeof CalculateBatchRiskOutputSchema>;
export type GetPriorDecisionsInput = z.infer<typeof GetPriorDecisionsInputSchema>;
export type GetPriorDecisionsOutput = z.infer<typeof GetPriorDecisionsOutputSchema>;
export type CreateActionProposalInput = z.infer<typeof CreateActionProposalInputSchema>;
export type CreateActionProposalOutput = z.infer<typeof CreateActionProposalOutputSchema>;
export type SubmitForApprovalInput = z.infer<typeof SubmitForApprovalInputSchema>;
export type SubmitForApprovalOutput = z.infer<typeof SubmitForApprovalOutputSchema>;
export type RecordApprovedActionInput = z.infer<typeof RecordApprovedActionInputSchema>;
export type RecordApprovedActionOutput = z.infer<typeof RecordApprovedActionOutputSchema>;
export type BuildRunReportInput = z.infer<typeof BuildRunReportInputSchema>;
export type BuildRunReportOutput = z.infer<typeof BuildRunReportOutputSchema>;