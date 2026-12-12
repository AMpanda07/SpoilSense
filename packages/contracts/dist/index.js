"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SubmitForApprovalOutputSchema = exports.SubmitForApprovalInputSchema = exports.CreateActionProposalOutputSchema = exports.CreateActionProposalInputSchema = exports.GetPriorDecisionsOutputSchema = exports.GetPriorDecisionsInputSchema = exports.CalculateBatchRiskOutputSchema = exports.CalculateBatchRiskInputSchema = exports.GetStorageReadingsOutputSchema = exports.GetStorageReadingsInputSchema = exports.GetSalesVelocityOutputSchema = exports.GetSalesVelocityInputSchema = exports.GetInventoryBatchesOutputSchema = exports.GetInventoryBatchesInputSchema = exports.ReportResponseSchema = exports.ApproveResponseSchema = exports.ApproveRequestSchema = exports.ProposalListResponseSchema = exports.RunStatusResponseSchema = exports.StartRunResponseSchema = exports.StartRunRequestSchema = exports.ImportPreviewResponseSchema = exports.ReportSchema = exports.AuditLogSchema = exports.AgentMemorySchema = exports.ApprovalSchema = exports.ActionProposalSchema = exports.AgentRunSchema = exports.AgentRunStepSchema = exports.RiskAssessmentSchema = exports.RiskFactorSchema = exports.ImportSummarySchema = exports.ImportRowErrorSchema = exports.ImportTypeSchema = exports.StorageReadingSchema = exports.SaleSchema = exports.BatchSchema = exports.ProductSchema = exports.StoreSchema = exports.StoreConfigSchema = exports.RiskWeightsSchema = exports.ActionTypeSchema = exports.ProposalStatusSchema = exports.ApprovalDecisionSchema = exports.StepStatusSchema = exports.RunStatusSchema = exports.ConfidenceSchema = exports.RiskLevelSchema = exports.ISODateSchema = exports.ObjectIdSchema = void 0;
exports.BuildRunReportOutputSchema = exports.BuildRunReportInputSchema = exports.RecordApprovedActionOutputSchema = exports.RecordApprovedActionInputSchema = void 0;
const zod_1 = require("zod");
/* ============================================================
 * Base primitives
 * ============================================================ */
exports.ObjectIdSchema = zod_1.z.string().regex(/^[0-9a-fA-F]{24}$/, "Invalid ObjectId");
exports.ISODateSchema = zod_1.z.string().datetime({ offset: true });
exports.RiskLevelSchema = zod_1.z.enum(["LOW", "MEDIUM", "HIGH", "CRITICAL", "INSUFFICIENT_DATA"]);
exports.ConfidenceSchema = zod_1.z.enum(["HIGH", "MEDIUM", "LOW"]);
exports.RunStatusSchema = zod_1.z.enum(["QUEUED", "RUNNING", "WAITING_APPROVAL", "COMPLETED", "FAILED", "CANCELLED"]);
exports.StepStatusSchema = zod_1.z.enum(["PENDING", "RUNNING", "COMPLETED", "FAILED", "SKIPPED"]);
exports.ApprovalDecisionSchema = zod_1.z.enum(["APPROVE", "REJECT", "EDIT"]);
exports.ProposalStatusSchema = zod_1.z.enum(["PENDING_APPROVAL", "APPROVED", "REJECTED", "EXECUTED"]);
exports.ActionTypeSchema = zod_1.z.enum([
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
exports.RiskWeightsSchema = zod_1.z.object({
    expiry: zod_1.z.number().min(0).max(1),
    stockCover: zod_1.z.number().min(0).max(1),
    stockAge: zod_1.z.number().min(0).max(1),
    storage: zod_1.z.number().min(0).max(1),
}).refine((w) => Math.abs(w.expiry + w.stockCover + w.stockAge + w.storage - 1) < 0.001, {
    message: "Weights must sum to 1",
});
exports.StoreConfigSchema = zod_1.z.object({
    expiryWindowDaysByCategory: zod_1.z.record(zod_1.z.string(), zod_1.z.number().int().positive()),
    stockCoverTargetDaysByCategory: zod_1.z.record(zod_1.z.string(), zod_1.z.number().int().positive()),
    weights: exports.RiskWeightsSchema,
});
exports.StoreSchema = zod_1.z.object({
    _id: exports.ObjectIdSchema.optional(),
    name: zod_1.z.string().min(1).max(100),
    timezone: zod_1.z.string().default("UTC"),
    riskConfig: exports.StoreConfigSchema,
    createdAt: exports.ISODateSchema.optional(),
    updatedAt: exports.ISODateSchema.optional(),
});
/* ============================================================
 * Products & Batches
 * ============================================================ */
exports.ProductSchema = zod_1.z.object({
    _id: exports.ObjectIdSchema.optional(),
    storeId: exports.ObjectIdSchema,
    sku: zod_1.z.string().min(1).max(50),
    name: zod_1.z.string().min(1).max(200),
    category: zod_1.z.string().min(1).max(100),
    unit: zod_1.z.string().min(1).max(20),
    supplierId: exports.ObjectIdSchema.optional(),
    storageLocationId: exports.ObjectIdSchema.optional(),
    createdAt: exports.ISODateSchema.optional(),
    updatedAt: exports.ISODateSchema.optional(),
});
exports.BatchSchema = zod_1.z.object({
    _id: exports.ObjectIdSchema.optional(),
    storeId: exports.ObjectIdSchema,
    productId: exports.ObjectIdSchema,
    batchCode: zod_1.z.string().min(1).max(100),
    receivedAt: exports.ISODateSchema,
    expiryDate: exports.ISODateSchema.optional(),
    bestBeforeDate: exports.ISODateSchema.optional(),
    quantityReceived: zod_1.z.number().positive(),
    quantityAvailable: zod_1.z.number().nonnegative(),
    unit: zod_1.z.string().min(1).max(20),
    sourceImportId: exports.ObjectIdSchema.optional(),
    status: zod_1.z.enum(["ACTIVE", "EXPIRED", "DEPLETED", "ARCHIVED", "TRANSFERRED"]).default("ACTIVE"),
    createdAt: exports.ISODateSchema.optional(),
    updatedAt: exports.ISODateSchema.optional(),
});
/* ============================================================
 * Sales
 * ============================================================ */
exports.SaleSchema = zod_1.z.object({
    _id: exports.ObjectIdSchema.optional(),
    storeId: exports.ObjectIdSchema,
    productId: exports.ObjectIdSchema,
    batchId: exports.ObjectIdSchema.optional(),
    soldAt: exports.ISODateSchema,
    quantity: zod_1.z.number().positive(),
    unit: zod_1.z.string().min(1).max(20),
    netRevenue: zod_1.z.number().optional(),
    sourceImportId: exports.ObjectIdSchema.optional(),
    createdAt: exports.ISODateSchema.optional(),
});
/* ============================================================
 * Storage readings
 * ============================================================ */
exports.StorageReadingSchema = zod_1.z.object({
    _id: exports.ObjectIdSchema.optional(),
    storeId: exports.ObjectIdSchema,
    locationId: exports.ObjectIdSchema,
    recordedAt: exports.ISODateSchema,
    temperatureC: zod_1.z.number().optional(),
    humidityPct: zod_1.z.number().min(0).max(100).optional(),
    source: zod_1.z.enum(["MANUAL", "SENSOR", "IMPORT", "SIMULATED"]).default("MANUAL"),
    qualityStatus: zod_1.z.enum(["GOOD", "QUESTIONABLE", "BAD", "MISSING"]).default("GOOD"),
    createdAt: exports.ISODateSchema.optional(),
});
/* ============================================================
 * Imports
 * ============================================================ */
exports.ImportTypeSchema = zod_1.z.enum(["INVENTORY", "SALES", "STORAGE_READINGS"]);
exports.ImportRowErrorSchema = zod_1.z.object({
    rowIndex: zod_1.z.number().int().nonnegative(),
    field: zod_1.z.string(),
    message: zod_1.z.string(),
    rawValue: zod_1.z.unknown().optional(),
});
exports.ImportSummarySchema = zod_1.z.object({
    _id: exports.ObjectIdSchema.optional(),
    storeId: exports.ObjectIdSchema,
    type: exports.ImportTypeSchema,
    filename: zod_1.z.string(),
    totalRows: zod_1.z.number().int().nonnegative(),
    acceptedRows: zod_1.z.number().int().nonnegative(),
    rejectedRows: zod_1.z.number().int().nonnegative(),
    errors: zod_1.z.array(exports.ImportRowErrorSchema),
    status: zod_1.z.enum(["PENDING", "PROCESSING", "COMPLETED", "FAILED"]),
    createdAt: exports.ISODateSchema.optional(),
    completedAt: exports.ISODateSchema.optional(),
});
/* ============================================================
 * Risk Engine
 * ============================================================ */
exports.RiskFactorSchema = zod_1.z.object({
    name: zod_1.z.string(),
    value: zod_1.z.number(),
    contribution: zod_1.z.number(),
    sourceRecordIds: zod_1.z.array(exports.ObjectIdSchema),
    explanation: zod_1.z.string().optional(),
});
exports.RiskAssessmentSchema = zod_1.z.object({
    _id: exports.ObjectIdSchema.optional(),
    storeId: exports.ObjectIdSchema,
    runId: exports.ObjectIdSchema,
    productId: exports.ObjectIdSchema,
    batchId: exports.ObjectIdSchema,
    score: zod_1.z.number().nullable(),
    level: exports.RiskLevelSchema,
    factors: zod_1.z.array(exports.RiskFactorSchema),
    confidence: exports.ConfidenceSchema,
    limitations: zod_1.z.array(zod_1.z.string()),
    assessedAt: exports.ISODateSchema,
    modelVersion: zod_1.z.string().default("1.0"),
});
/* ============================================================
 * Agent Runs & Steps
 * ============================================================ */
exports.AgentRunStepSchema = zod_1.z.object({
    _id: exports.ObjectIdSchema.optional(),
    runId: exports.ObjectIdSchema,
    storeId: exports.ObjectIdSchema,
    stepKey: zod_1.z.string(),
    order: zod_1.z.number().int().nonnegative(),
    status: exports.StepStatusSchema,
    attempt: zod_1.z.number().int().positive().default(1),
    inputSummary: zod_1.z.unknown().optional(),
    outputRef: zod_1.z.unknown().optional(),
    startedAt: exports.ISODateSchema.optional(),
    completedAt: exports.ISODateSchema.optional(),
    errorCode: zod_1.z.string().optional(),
    idempotencyKey: zod_1.z.string(),
});
exports.AgentRunSchema = zod_1.z.object({
    _id: exports.ObjectIdSchema.optional(),
    storeId: exports.ObjectIdSchema,
    status: exports.RunStatusSchema,
    trigger: zod_1.z.enum(["MANUAL", "SCHEDULED", "RETRY"]).default("MANUAL"),
    currentStepKey: zod_1.z.string().optional(),
    startedAt: exports.ISODateSchema.optional(),
    completedAt: exports.ISODateSchema.optional(),
    summary: zod_1.z.string().optional(),
    errorSummary: zod_1.z.string().optional(),
    createdBy: exports.ObjectIdSchema.optional(),
    createdAt: exports.ISODateSchema.optional(),
    updatedAt: exports.ISODateSchema.optional(),
});
/* ============================================================
 * Action Proposals & Approvals
 * ============================================================ */
exports.ActionProposalSchema = zod_1.z.object({
    _id: exports.ObjectIdSchema.optional(),
    storeId: exports.ObjectIdSchema,
    runId: exports.ObjectIdSchema,
    productId: exports.ObjectIdSchema,
    batchId: exports.ObjectIdSchema,
    actionType: exports.ActionTypeSchema,
    title: zod_1.z.string().min(1).max(200),
    rationale: zod_1.z.string(),
    evidenceRefs: zod_1.z.array(exports.ObjectIdSchema),
    assumptions: zod_1.z.array(zod_1.z.string()),
    expectedImpact: zod_1.z.string().optional(),
    payload: zod_1.z.record(zod_1.z.unknown()),
    status: exports.ProposalStatusSchema.default("PENDING_APPROVAL"),
    createdAt: exports.ISODateSchema.optional(),
    updatedAt: exports.ISODateSchema.optional(),
});
exports.ApprovalSchema = zod_1.z.object({
    _id: exports.ObjectIdSchema.optional(),
    storeId: exports.ObjectIdSchema,
    proposalId: exports.ObjectIdSchema,
    actorId: exports.ObjectIdSchema.optional(),
    decision: exports.ApprovalDecisionSchema,
    reason: zod_1.z.string().optional(),
    approvedPayload: zod_1.z.record(zod_1.z.unknown()).optional(),
    decidedAt: exports.ISODateSchema,
});
/* ============================================================
 * Memory
 * ============================================================ */
exports.AgentMemorySchema = zod_1.z.object({
    _id: exports.ObjectIdSchema.optional(),
    storeId: exports.ObjectIdSchema,
    memoryType: zod_1.z.enum(["RECOMMENDATION", "REJECTION_REASON", "THRESHOLD_PREFERENCE", "DATA_QUALITY_ISSUE", "WASTE_RECORD"]),
    entityRefs: zod_1.z.array(exports.ObjectIdSchema),
    content: zod_1.z.string(),
    outcome: zod_1.z.string().optional(),
    confidence: zod_1.z.number().min(0).max(1).optional(),
    createdAt: exports.ISODateSchema.optional(),
    updatedAt: exports.ISODateSchema.optional(),
    expiresAt: exports.ISODateSchema.optional(),
});
/* ============================================================
 * Audit
 * ============================================================ */
exports.AuditLogSchema = zod_1.z.object({
    _id: exports.ObjectIdSchema.optional(),
    storeId: exports.ObjectIdSchema,
    runId: exports.ObjectIdSchema.optional(),
    actorType: zod_1.z.enum(["SYSTEM", "USER", "AGENT", "LLM"]),
    actorId: exports.ObjectIdSchema.optional(),
    action: zod_1.z.string(),
    targetType: zod_1.z.string(),
    targetId: exports.ObjectIdSchema.optional(),
    before: zod_1.z.unknown().optional(),
    after: zod_1.z.unknown().optional(),
    result: zod_1.z.enum(["SUCCESS", "FAILURE", "PARTIAL"]),
    createdAt: exports.ISODateSchema,
});
/* ============================================================
 * Reports
 * ============================================================ */
exports.ReportSchema = zod_1.z.object({
    _id: exports.ObjectIdSchema.optional(),
    storeId: exports.ObjectIdSchema,
    runId: exports.ObjectIdSchema,
    generatedAt: exports.ISODateSchema,
    topRisks: zod_1.z.array(zod_1.z.object({
        batchId: exports.ObjectIdSchema,
        productName: zod_1.z.string(),
        score: zod_1.z.number(),
        level: exports.RiskLevelSchema,
        summary: zod_1.z.string(),
    })),
    proposals: zod_1.z.array(zod_1.z.object({
        proposalId: exports.ObjectIdSchema,
        actionType: exports.ActionTypeSchema,
        title: zod_1.z.string(),
        status: exports.ProposalStatusSchema,
        decision: exports.ApprovalDecisionSchema.optional(),
    })),
    unresolvedIssues: zod_1.z.array(zod_1.z.object({
        description: zod_1.z.string(),
        severity: zod_1.z.enum(["LOW", "MEDIUM", "HIGH"]),
    })),
    dataQualityWarnings: zod_1.z.array(zod_1.z.string()),
    auditSummary: zod_1.z.object({
        totalSteps: zod_1.z.number(),
        failedSteps: zod_1.z.number(),
        retriedSteps: zod_1.z.number(),
        approvalsGranted: zod_1.z.number(),
        approvalsRejected: zod_1.z.number(),
    }),
});
/* ============================================================
 * API Request/Response shapes
 * ============================================================ */
exports.ImportPreviewResponseSchema = zod_1.z.object({
    importId: exports.ObjectIdSchema,
    headers: zod_1.z.array(zod_1.z.string()),
    sampleRows: zod_1.z.array(zod_1.z.record(zod_1.z.string())),
    totalRows: zod_1.z.number().int(),
    detectedMapping: zod_1.z.record(zod_1.z.string()).optional(),
});
exports.StartRunRequestSchema = zod_1.z.object({
    storeId: exports.ObjectIdSchema,
    trigger: zod_1.z.enum(["MANUAL", "SCHEDULED", "RETRY"]).default("MANUAL"),
});
exports.StartRunResponseSchema = zod_1.z.object({
    runId: exports.ObjectIdSchema,
    status: exports.RunStatusSchema,
});
exports.RunStatusResponseSchema = zod_1.z.object({
    run: exports.AgentRunSchema,
    steps: zod_1.z.array(exports.AgentRunStepSchema),
});
exports.ProposalListResponseSchema = zod_1.z.object({
    proposals: zod_1.z.array(exports.ActionProposalSchema),
});
exports.ApproveRequestSchema = zod_1.z.object({
    decision: exports.ApprovalDecisionSchema,
    reason: zod_1.z.string().optional(),
    editedPayload: zod_1.z.record(zod_1.z.unknown()).optional(),
});
exports.ApproveResponseSchema = zod_1.z.object({
    proposal: exports.ActionProposalSchema,
    approval: exports.ApprovalSchema,
    auditEvent: exports.AuditLogSchema,
});
exports.ReportResponseSchema = zod_1.z.object({
    report: exports.ReportSchema,
});
/* ============================================================
 * Tool Contracts (for agent)
 * ============================================================ */
exports.GetInventoryBatchesInputSchema = zod_1.z.object({
    storeId: exports.ObjectIdSchema,
    filters: zod_1.z.object({
        productIds: zod_1.z.array(exports.ObjectIdSchema).optional(),
        statuses: zod_1.z.array(zod_1.z.enum(["ACTIVE", "EXPIRED", "DEPLETED", "ARCHIVED", "TRANSFERRED"])).optional(),
        expiryBefore: exports.ISODateSchema.optional(),
    }).optional(),
});
exports.GetInventoryBatchesOutputSchema = zod_1.z.object({
    batches: zod_1.z.array(exports.BatchSchema.extend({ product: exports.ProductSchema.optional() })),
});
exports.GetSalesVelocityInputSchema = zod_1.z.object({
    storeId: exports.ObjectIdSchema,
    productIds: zod_1.z.array(exports.ObjectIdSchema),
    windowDays: zod_1.z.number().int().positive().default(30),
});
exports.GetSalesVelocityOutputSchema = zod_1.z.object({
    velocities: zod_1.z.array(zod_1.z.object({
        productId: exports.ObjectIdSchema,
        avgDailySales: zod_1.z.number().nonnegative(),
        sampleSize: zod_1.z.number().int().nonnegative(),
        windowDays: zod_1.z.number().int().positive(),
        hasZeroSales: zod_1.z.boolean(),
    })),
});
exports.GetStorageReadingsInputSchema = zod_1.z.object({
    storeId: exports.ObjectIdSchema,
    locationIds: zod_1.z.array(exports.ObjectIdSchema).optional(),
    timeRange: zod_1.z.object({
        from: exports.ISODateSchema,
        to: exports.ISODateSchema,
    }).optional(),
});
exports.GetStorageReadingsOutputSchema = zod_1.z.object({
    readings: zod_1.z.array(exports.StorageReadingSchema),
    coverage: zod_1.z.object({
        locationsWithData: zod_1.z.number().int(),
        totalLocations: zod_1.z.number().int(),
        gapHours: zod_1.z.number().nonnegative(),
    }),
});
exports.CalculateBatchRiskInputSchema = zod_1.z.object({
    batchId: exports.ObjectIdSchema,
    factorConfig: zod_1.z.object({
        expiryWindowDays: zod_1.z.number().int().positive().optional(),
        stockCoverTargetDays: zod_1.z.number().int().positive().optional(),
        weights: exports.RiskWeightsSchema,
    }).optional(),
});
exports.CalculateBatchRiskOutputSchema = zod_1.z.object({
    assessment: exports.RiskAssessmentSchema,
});
exports.GetPriorDecisionsInputSchema = zod_1.z.object({
    storeId: exports.ObjectIdSchema,
    productId: exports.ObjectIdSchema.optional(),
    batchId: exports.ObjectIdSchema.optional(),
    limit: zod_1.z.number().int().positive().default(10),
});
exports.GetPriorDecisionsOutputSchema = zod_1.z.object({
    decisions: zod_1.z.array(zod_1.z.object({
        proposal: exports.ActionProposalSchema,
        approval: exports.ApprovalSchema.optional(),
        memory: exports.AgentMemorySchema.optional(),
    })),
});
exports.CreateActionProposalInputSchema = zod_1.z.object({
    storeId: exports.ObjectIdSchema,
    runId: exports.ObjectIdSchema,
    productId: exports.ObjectIdSchema,
    batchId: exports.ObjectIdSchema,
    actionType: exports.ActionTypeSchema,
    title: zod_1.z.string(),
    rationale: zod_1.z.string(),
    evidenceRefs: zod_1.z.array(exports.ObjectIdSchema),
    assumptions: zod_1.z.array(zod_1.z.string()),
    expectedImpact: zod_1.z.string().optional(),
    payload: zod_1.z.record(zod_1.z.unknown()),
});
exports.CreateActionProposalOutputSchema = zod_1.z.object({
    proposal: exports.ActionProposalSchema,
});
exports.SubmitForApprovalInputSchema = zod_1.z.object({
    proposalId: exports.ObjectIdSchema,
});
exports.SubmitForApprovalOutputSchema = zod_1.z.object({
    proposal: exports.ActionProposalSchema,
});
exports.RecordApprovedActionInputSchema = zod_1.z.object({
    proposalId: exports.ObjectIdSchema,
    approvalId: exports.ObjectIdSchema,
    idempotencyKey: zod_1.z.string(),
});
exports.RecordApprovedActionOutputSchema = zod_1.z.object({
    actionRecord: zod_1.z.object({
        proposalId: exports.ObjectIdSchema,
        executedAt: exports.ISODateSchema,
        result: zod_1.z.enum(["SUCCESS", "FAILURE"]),
    }),
    auditEvent: exports.AuditLogSchema,
});
exports.BuildRunReportInputSchema = zod_1.z.object({
    runId: exports.ObjectIdSchema,
});
exports.BuildRunReportOutputSchema = zod_1.z.object({
    report: exports.ReportSchema,
});
