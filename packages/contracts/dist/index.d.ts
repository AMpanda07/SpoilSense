import { z } from "zod";
export declare const ObjectIdSchema: z.ZodString;
export declare const ISODateSchema: z.ZodString;
export declare const RiskLevelSchema: z.ZodEnum<["LOW", "MEDIUM", "HIGH", "CRITICAL", "INSUFFICIENT_DATA"]>;
export declare const ConfidenceSchema: z.ZodEnum<["HIGH", "MEDIUM", "LOW"]>;
export declare const RunStatusSchema: z.ZodEnum<["QUEUED", "RUNNING", "WAITING_APPROVAL", "COMPLETED", "FAILED", "CANCELLED"]>;
export declare const StepStatusSchema: z.ZodEnum<["PENDING", "RUNNING", "COMPLETED", "FAILED", "SKIPPED"]>;
export declare const ApprovalDecisionSchema: z.ZodEnum<["APPROVE", "REJECT", "EDIT"]>;
export declare const ProposalStatusSchema: z.ZodEnum<["PENDING_APPROVAL", "APPROVED", "REJECTED", "EXECUTED"]>;
export declare const ActionTypeSchema: z.ZodEnum<["PRIORITISE_ROTATION", "INCREASE_VISIBILITY", "MARKDOWN_PROPOSAL", "TRANSFER_PROPOSAL", "REQUEST_INSPECTION", "CONTACT_SUPPLIER", "MARK_FOR_REVIEW"]>;
export declare const RiskWeightsSchema: z.ZodEffects<z.ZodObject<{
    expiry: z.ZodNumber;
    stockCover: z.ZodNumber;
    stockAge: z.ZodNumber;
    storage: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    expiry: number;
    stockCover: number;
    stockAge: number;
    storage: number;
}, {
    expiry: number;
    stockCover: number;
    stockAge: number;
    storage: number;
}>, {
    expiry: number;
    stockCover: number;
    stockAge: number;
    storage: number;
}, {
    expiry: number;
    stockCover: number;
    stockAge: number;
    storage: number;
}>;
export declare const StoreConfigSchema: z.ZodObject<{
    expiryWindowDaysByCategory: z.ZodRecord<z.ZodString, z.ZodNumber>;
    stockCoverTargetDaysByCategory: z.ZodRecord<z.ZodString, z.ZodNumber>;
    weights: z.ZodEffects<z.ZodObject<{
        expiry: z.ZodNumber;
        stockCover: z.ZodNumber;
        stockAge: z.ZodNumber;
        storage: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        expiry: number;
        stockCover: number;
        stockAge: number;
        storage: number;
    }, {
        expiry: number;
        stockCover: number;
        stockAge: number;
        storage: number;
    }>, {
        expiry: number;
        stockCover: number;
        stockAge: number;
        storage: number;
    }, {
        expiry: number;
        stockCover: number;
        stockAge: number;
        storage: number;
    }>;
}, "strip", z.ZodTypeAny, {
    expiryWindowDaysByCategory: Record<string, number>;
    stockCoverTargetDaysByCategory: Record<string, number>;
    weights: {
        expiry: number;
        stockCover: number;
        stockAge: number;
        storage: number;
    };
}, {
    expiryWindowDaysByCategory: Record<string, number>;
    stockCoverTargetDaysByCategory: Record<string, number>;
    weights: {
        expiry: number;
        stockCover: number;
        stockAge: number;
        storage: number;
    };
}>;
export declare const StoreSchema: z.ZodObject<{
    _id: z.ZodOptional<z.ZodString>;
    name: z.ZodString;
    timezone: z.ZodDefault<z.ZodString>;
    riskConfig: z.ZodObject<{
        expiryWindowDaysByCategory: z.ZodRecord<z.ZodString, z.ZodNumber>;
        stockCoverTargetDaysByCategory: z.ZodRecord<z.ZodString, z.ZodNumber>;
        weights: z.ZodEffects<z.ZodObject<{
            expiry: z.ZodNumber;
            stockCover: z.ZodNumber;
            stockAge: z.ZodNumber;
            storage: z.ZodNumber;
        }, "strip", z.ZodTypeAny, {
            expiry: number;
            stockCover: number;
            stockAge: number;
            storage: number;
        }, {
            expiry: number;
            stockCover: number;
            stockAge: number;
            storage: number;
        }>, {
            expiry: number;
            stockCover: number;
            stockAge: number;
            storage: number;
        }, {
            expiry: number;
            stockCover: number;
            stockAge: number;
            storage: number;
        }>;
    }, "strip", z.ZodTypeAny, {
        expiryWindowDaysByCategory: Record<string, number>;
        stockCoverTargetDaysByCategory: Record<string, number>;
        weights: {
            expiry: number;
            stockCover: number;
            stockAge: number;
            storage: number;
        };
    }, {
        expiryWindowDaysByCategory: Record<string, number>;
        stockCoverTargetDaysByCategory: Record<string, number>;
        weights: {
            expiry: number;
            stockCover: number;
            stockAge: number;
            storage: number;
        };
    }>;
    createdAt: z.ZodOptional<z.ZodString>;
    updatedAt: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name: string;
    timezone: string;
    riskConfig: {
        expiryWindowDaysByCategory: Record<string, number>;
        stockCoverTargetDaysByCategory: Record<string, number>;
        weights: {
            expiry: number;
            stockCover: number;
            stockAge: number;
            storage: number;
        };
    };
    _id?: string | undefined;
    createdAt?: string | undefined;
    updatedAt?: string | undefined;
}, {
    name: string;
    riskConfig: {
        expiryWindowDaysByCategory: Record<string, number>;
        stockCoverTargetDaysByCategory: Record<string, number>;
        weights: {
            expiry: number;
            stockCover: number;
            stockAge: number;
            storage: number;
        };
    };
    _id?: string | undefined;
    timezone?: string | undefined;
    createdAt?: string | undefined;
    updatedAt?: string | undefined;
}>;
export type Store = z.infer<typeof StoreSchema>;
export type StoreConfig = z.infer<typeof StoreConfigSchema>;
export type RiskWeights = z.infer<typeof RiskWeightsSchema>;
export declare const ProductSchema: z.ZodObject<{
    _id: z.ZodOptional<z.ZodString>;
    storeId: z.ZodString;
    sku: z.ZodString;
    name: z.ZodString;
    category: z.ZodString;
    unit: z.ZodString;
    supplierId: z.ZodOptional<z.ZodString>;
    storageLocationId: z.ZodOptional<z.ZodString>;
    createdAt: z.ZodOptional<z.ZodString>;
    updatedAt: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name: string;
    storeId: string;
    sku: string;
    category: string;
    unit: string;
    _id?: string | undefined;
    createdAt?: string | undefined;
    updatedAt?: string | undefined;
    supplierId?: string | undefined;
    storageLocationId?: string | undefined;
}, {
    name: string;
    storeId: string;
    sku: string;
    category: string;
    unit: string;
    _id?: string | undefined;
    createdAt?: string | undefined;
    updatedAt?: string | undefined;
    supplierId?: string | undefined;
    storageLocationId?: string | undefined;
}>;
export declare const BatchSchema: z.ZodObject<{
    _id: z.ZodOptional<z.ZodString>;
    storeId: z.ZodString;
    productId: z.ZodString;
    batchCode: z.ZodString;
    receivedAt: z.ZodString;
    expiryDate: z.ZodOptional<z.ZodString>;
    bestBeforeDate: z.ZodOptional<z.ZodString>;
    quantityReceived: z.ZodNumber;
    quantityAvailable: z.ZodNumber;
    unit: z.ZodString;
    sourceImportId: z.ZodOptional<z.ZodString>;
    status: z.ZodDefault<z.ZodEnum<["ACTIVE", "EXPIRED", "DEPLETED", "ARCHIVED", "TRANSFERRED"]>>;
    createdAt: z.ZodOptional<z.ZodString>;
    updatedAt: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    status: "ACTIVE" | "EXPIRED" | "DEPLETED" | "ARCHIVED" | "TRANSFERRED";
    storeId: string;
    unit: string;
    productId: string;
    batchCode: string;
    receivedAt: string;
    quantityReceived: number;
    quantityAvailable: number;
    _id?: string | undefined;
    createdAt?: string | undefined;
    updatedAt?: string | undefined;
    expiryDate?: string | undefined;
    bestBeforeDate?: string | undefined;
    sourceImportId?: string | undefined;
}, {
    storeId: string;
    unit: string;
    productId: string;
    batchCode: string;
    receivedAt: string;
    quantityReceived: number;
    quantityAvailable: number;
    status?: "ACTIVE" | "EXPIRED" | "DEPLETED" | "ARCHIVED" | "TRANSFERRED" | undefined;
    _id?: string | undefined;
    createdAt?: string | undefined;
    updatedAt?: string | undefined;
    expiryDate?: string | undefined;
    bestBeforeDate?: string | undefined;
    sourceImportId?: string | undefined;
}>;
export type Product = z.infer<typeof ProductSchema>;
export type Batch = z.infer<typeof BatchSchema>;
export declare const SaleSchema: z.ZodObject<{
    _id: z.ZodOptional<z.ZodString>;
    storeId: z.ZodString;
    productId: z.ZodString;
    batchId: z.ZodOptional<z.ZodString>;
    soldAt: z.ZodString;
    quantity: z.ZodNumber;
    unit: z.ZodString;
    netRevenue: z.ZodOptional<z.ZodNumber>;
    sourceImportId: z.ZodOptional<z.ZodString>;
    createdAt: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    storeId: string;
    unit: string;
    productId: string;
    soldAt: string;
    quantity: number;
    _id?: string | undefined;
    createdAt?: string | undefined;
    sourceImportId?: string | undefined;
    batchId?: string | undefined;
    netRevenue?: number | undefined;
}, {
    storeId: string;
    unit: string;
    productId: string;
    soldAt: string;
    quantity: number;
    _id?: string | undefined;
    createdAt?: string | undefined;
    sourceImportId?: string | undefined;
    batchId?: string | undefined;
    netRevenue?: number | undefined;
}>;
export type Sale = z.infer<typeof SaleSchema>;
export declare const StorageReadingSchema: z.ZodObject<{
    _id: z.ZodOptional<z.ZodString>;
    storeId: z.ZodString;
    locationId: z.ZodString;
    recordedAt: z.ZodString;
    temperatureC: z.ZodOptional<z.ZodNumber>;
    humidityPct: z.ZodOptional<z.ZodNumber>;
    source: z.ZodDefault<z.ZodEnum<["MANUAL", "SENSOR", "IMPORT", "SIMULATED"]>>;
    qualityStatus: z.ZodDefault<z.ZodEnum<["GOOD", "QUESTIONABLE", "BAD", "MISSING"]>>;
    createdAt: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    storeId: string;
    locationId: string;
    recordedAt: string;
    source: "MANUAL" | "SENSOR" | "IMPORT" | "SIMULATED";
    qualityStatus: "GOOD" | "QUESTIONABLE" | "BAD" | "MISSING";
    _id?: string | undefined;
    createdAt?: string | undefined;
    temperatureC?: number | undefined;
    humidityPct?: number | undefined;
}, {
    storeId: string;
    locationId: string;
    recordedAt: string;
    _id?: string | undefined;
    createdAt?: string | undefined;
    temperatureC?: number | undefined;
    humidityPct?: number | undefined;
    source?: "MANUAL" | "SENSOR" | "IMPORT" | "SIMULATED" | undefined;
    qualityStatus?: "GOOD" | "QUESTIONABLE" | "BAD" | "MISSING" | undefined;
}>;
export type StorageReading = z.infer<typeof StorageReadingSchema>;
export declare const ImportTypeSchema: z.ZodEnum<["INVENTORY", "SALES", "STORAGE_READINGS"]>;
export declare const ImportRowErrorSchema: z.ZodObject<{
    rowIndex: z.ZodNumber;
    field: z.ZodString;
    message: z.ZodString;
    rawValue: z.ZodOptional<z.ZodUnknown>;
}, "strip", z.ZodTypeAny, {
    message: string;
    rowIndex: number;
    field: string;
    rawValue?: unknown;
}, {
    message: string;
    rowIndex: number;
    field: string;
    rawValue?: unknown;
}>;
export declare const ImportSummarySchema: z.ZodObject<{
    _id: z.ZodOptional<z.ZodString>;
    storeId: z.ZodString;
    type: z.ZodEnum<["INVENTORY", "SALES", "STORAGE_READINGS"]>;
    filename: z.ZodString;
    totalRows: z.ZodNumber;
    acceptedRows: z.ZodNumber;
    rejectedRows: z.ZodNumber;
    errors: z.ZodArray<z.ZodObject<{
        rowIndex: z.ZodNumber;
        field: z.ZodString;
        message: z.ZodString;
        rawValue: z.ZodOptional<z.ZodUnknown>;
    }, "strip", z.ZodTypeAny, {
        message: string;
        rowIndex: number;
        field: string;
        rawValue?: unknown;
    }, {
        message: string;
        rowIndex: number;
        field: string;
        rawValue?: unknown;
    }>, "many">;
    status: z.ZodEnum<["PENDING", "PROCESSING", "COMPLETED", "FAILED"]>;
    createdAt: z.ZodOptional<z.ZodString>;
    completedAt: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    type: "INVENTORY" | "SALES" | "STORAGE_READINGS";
    status: "COMPLETED" | "FAILED" | "PENDING" | "PROCESSING";
    storeId: string;
    filename: string;
    totalRows: number;
    acceptedRows: number;
    rejectedRows: number;
    errors: {
        message: string;
        rowIndex: number;
        field: string;
        rawValue?: unknown;
    }[];
    _id?: string | undefined;
    createdAt?: string | undefined;
    completedAt?: string | undefined;
}, {
    type: "INVENTORY" | "SALES" | "STORAGE_READINGS";
    status: "COMPLETED" | "FAILED" | "PENDING" | "PROCESSING";
    storeId: string;
    filename: string;
    totalRows: number;
    acceptedRows: number;
    rejectedRows: number;
    errors: {
        message: string;
        rowIndex: number;
        field: string;
        rawValue?: unknown;
    }[];
    _id?: string | undefined;
    createdAt?: string | undefined;
    completedAt?: string | undefined;
}>;
export type ImportSummary = z.infer<typeof ImportSummarySchema>;
export type ImportRowError = z.infer<typeof ImportRowErrorSchema>;
export declare const RiskFactorSchema: z.ZodObject<{
    name: z.ZodString;
    value: z.ZodNumber;
    contribution: z.ZodNumber;
    sourceRecordIds: z.ZodArray<z.ZodString, "many">;
    explanation: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    value: number;
    name: string;
    contribution: number;
    sourceRecordIds: string[];
    explanation?: string | undefined;
}, {
    value: number;
    name: string;
    contribution: number;
    sourceRecordIds: string[];
    explanation?: string | undefined;
}>;
export declare const RiskAssessmentSchema: z.ZodObject<{
    _id: z.ZodOptional<z.ZodString>;
    storeId: z.ZodString;
    runId: z.ZodString;
    productId: z.ZodString;
    batchId: z.ZodString;
    score: z.ZodNullable<z.ZodNumber>;
    level: z.ZodEnum<["LOW", "MEDIUM", "HIGH", "CRITICAL", "INSUFFICIENT_DATA"]>;
    factors: z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        value: z.ZodNumber;
        contribution: z.ZodNumber;
        sourceRecordIds: z.ZodArray<z.ZodString, "many">;
        explanation: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        value: number;
        name: string;
        contribution: number;
        sourceRecordIds: string[];
        explanation?: string | undefined;
    }, {
        value: number;
        name: string;
        contribution: number;
        sourceRecordIds: string[];
        explanation?: string | undefined;
    }>, "many">;
    confidence: z.ZodEnum<["HIGH", "MEDIUM", "LOW"]>;
    limitations: z.ZodArray<z.ZodString, "many">;
    assessedAt: z.ZodString;
    modelVersion: z.ZodDefault<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    storeId: string;
    productId: string;
    batchId: string;
    runId: string;
    score: number | null;
    level: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | "INSUFFICIENT_DATA";
    factors: {
        value: number;
        name: string;
        contribution: number;
        sourceRecordIds: string[];
        explanation?: string | undefined;
    }[];
    confidence: "LOW" | "MEDIUM" | "HIGH";
    limitations: string[];
    assessedAt: string;
    modelVersion: string;
    _id?: string | undefined;
}, {
    storeId: string;
    productId: string;
    batchId: string;
    runId: string;
    score: number | null;
    level: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | "INSUFFICIENT_DATA";
    factors: {
        value: number;
        name: string;
        contribution: number;
        sourceRecordIds: string[];
        explanation?: string | undefined;
    }[];
    confidence: "LOW" | "MEDIUM" | "HIGH";
    limitations: string[];
    assessedAt: string;
    _id?: string | undefined;
    modelVersion?: string | undefined;
}>;
export type RiskAssessment = z.infer<typeof RiskAssessmentSchema>;
export type RiskFactor = z.infer<typeof RiskFactorSchema>;
export declare const AgentRunStepSchema: z.ZodObject<{
    _id: z.ZodOptional<z.ZodString>;
    runId: z.ZodString;
    storeId: z.ZodString;
    stepKey: z.ZodString;
    order: z.ZodNumber;
    status: z.ZodEnum<["PENDING", "RUNNING", "COMPLETED", "FAILED", "SKIPPED"]>;
    attempt: z.ZodDefault<z.ZodNumber>;
    inputSummary: z.ZodOptional<z.ZodUnknown>;
    outputRef: z.ZodOptional<z.ZodUnknown>;
    startedAt: z.ZodOptional<z.ZodString>;
    completedAt: z.ZodOptional<z.ZodString>;
    errorCode: z.ZodOptional<z.ZodString>;
    idempotencyKey: z.ZodString;
}, "strip", z.ZodTypeAny, {
    status: "RUNNING" | "COMPLETED" | "FAILED" | "PENDING" | "SKIPPED";
    storeId: string;
    runId: string;
    stepKey: string;
    order: number;
    attempt: number;
    idempotencyKey: string;
    _id?: string | undefined;
    completedAt?: string | undefined;
    inputSummary?: unknown;
    outputRef?: unknown;
    startedAt?: string | undefined;
    errorCode?: string | undefined;
}, {
    status: "RUNNING" | "COMPLETED" | "FAILED" | "PENDING" | "SKIPPED";
    storeId: string;
    runId: string;
    stepKey: string;
    order: number;
    idempotencyKey: string;
    _id?: string | undefined;
    completedAt?: string | undefined;
    attempt?: number | undefined;
    inputSummary?: unknown;
    outputRef?: unknown;
    startedAt?: string | undefined;
    errorCode?: string | undefined;
}>;
export declare const AgentRunSchema: z.ZodObject<{
    _id: z.ZodOptional<z.ZodString>;
    storeId: z.ZodString;
    status: z.ZodEnum<["QUEUED", "RUNNING", "WAITING_APPROVAL", "COMPLETED", "FAILED", "CANCELLED"]>;
    trigger: z.ZodDefault<z.ZodEnum<["MANUAL", "SCHEDULED", "RETRY"]>>;
    currentStepKey: z.ZodOptional<z.ZodString>;
    startedAt: z.ZodOptional<z.ZodString>;
    completedAt: z.ZodOptional<z.ZodString>;
    summary: z.ZodOptional<z.ZodString>;
    errorSummary: z.ZodOptional<z.ZodString>;
    createdBy: z.ZodOptional<z.ZodString>;
    createdAt: z.ZodOptional<z.ZodString>;
    updatedAt: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    status: "QUEUED" | "RUNNING" | "WAITING_APPROVAL" | "COMPLETED" | "FAILED" | "CANCELLED";
    storeId: string;
    trigger: "MANUAL" | "SCHEDULED" | "RETRY";
    _id?: string | undefined;
    createdAt?: string | undefined;
    updatedAt?: string | undefined;
    completedAt?: string | undefined;
    startedAt?: string | undefined;
    currentStepKey?: string | undefined;
    summary?: string | undefined;
    errorSummary?: string | undefined;
    createdBy?: string | undefined;
}, {
    status: "QUEUED" | "RUNNING" | "WAITING_APPROVAL" | "COMPLETED" | "FAILED" | "CANCELLED";
    storeId: string;
    _id?: string | undefined;
    createdAt?: string | undefined;
    updatedAt?: string | undefined;
    completedAt?: string | undefined;
    startedAt?: string | undefined;
    trigger?: "MANUAL" | "SCHEDULED" | "RETRY" | undefined;
    currentStepKey?: string | undefined;
    summary?: string | undefined;
    errorSummary?: string | undefined;
    createdBy?: string | undefined;
}>;
export type AgentRun = z.infer<typeof AgentRunSchema>;
export type AgentRunStep = z.infer<typeof AgentRunStepSchema>;
export declare const ActionProposalSchema: z.ZodObject<{
    _id: z.ZodOptional<z.ZodString>;
    storeId: z.ZodString;
    runId: z.ZodString;
    productId: z.ZodString;
    batchId: z.ZodString;
    actionType: z.ZodEnum<["PRIORITISE_ROTATION", "INCREASE_VISIBILITY", "MARKDOWN_PROPOSAL", "TRANSFER_PROPOSAL", "REQUEST_INSPECTION", "CONTACT_SUPPLIER", "MARK_FOR_REVIEW"]>;
    title: z.ZodString;
    rationale: z.ZodString;
    evidenceRefs: z.ZodArray<z.ZodString, "many">;
    assumptions: z.ZodArray<z.ZodString, "many">;
    expectedImpact: z.ZodOptional<z.ZodString>;
    payload: z.ZodRecord<z.ZodString, z.ZodUnknown>;
    status: z.ZodDefault<z.ZodEnum<["PENDING_APPROVAL", "APPROVED", "REJECTED", "EXECUTED"]>>;
    createdAt: z.ZodOptional<z.ZodString>;
    updatedAt: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    status: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED";
    storeId: string;
    productId: string;
    batchId: string;
    runId: string;
    actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
    title: string;
    rationale: string;
    evidenceRefs: string[];
    assumptions: string[];
    payload: Record<string, unknown>;
    _id?: string | undefined;
    createdAt?: string | undefined;
    updatedAt?: string | undefined;
    expectedImpact?: string | undefined;
}, {
    storeId: string;
    productId: string;
    batchId: string;
    runId: string;
    actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
    title: string;
    rationale: string;
    evidenceRefs: string[];
    assumptions: string[];
    payload: Record<string, unknown>;
    status?: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED" | undefined;
    _id?: string | undefined;
    createdAt?: string | undefined;
    updatedAt?: string | undefined;
    expectedImpact?: string | undefined;
}>;
export declare const ApprovalSchema: z.ZodObject<{
    _id: z.ZodOptional<z.ZodString>;
    storeId: z.ZodString;
    proposalId: z.ZodString;
    actorId: z.ZodOptional<z.ZodString>;
    decision: z.ZodEnum<["APPROVE", "REJECT", "EDIT"]>;
    reason: z.ZodOptional<z.ZodString>;
    approvedPayload: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
    decidedAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    storeId: string;
    proposalId: string;
    decision: "APPROVE" | "REJECT" | "EDIT";
    decidedAt: string;
    _id?: string | undefined;
    actorId?: string | undefined;
    reason?: string | undefined;
    approvedPayload?: Record<string, unknown> | undefined;
}, {
    storeId: string;
    proposalId: string;
    decision: "APPROVE" | "REJECT" | "EDIT";
    decidedAt: string;
    _id?: string | undefined;
    actorId?: string | undefined;
    reason?: string | undefined;
    approvedPayload?: Record<string, unknown> | undefined;
}>;
export type ActionProposal = z.infer<typeof ActionProposalSchema>;
export type Approval = z.infer<typeof ApprovalSchema>;
export declare const AgentMemorySchema: z.ZodObject<{
    _id: z.ZodOptional<z.ZodString>;
    storeId: z.ZodString;
    memoryType: z.ZodEnum<["RECOMMENDATION", "REJECTION_REASON", "THRESHOLD_PREFERENCE", "DATA_QUALITY_ISSUE", "WASTE_RECORD"]>;
    entityRefs: z.ZodArray<z.ZodString, "many">;
    content: z.ZodString;
    outcome: z.ZodOptional<z.ZodString>;
    confidence: z.ZodOptional<z.ZodNumber>;
    createdAt: z.ZodOptional<z.ZodString>;
    updatedAt: z.ZodOptional<z.ZodString>;
    expiresAt: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    storeId: string;
    memoryType: "RECOMMENDATION" | "REJECTION_REASON" | "THRESHOLD_PREFERENCE" | "DATA_QUALITY_ISSUE" | "WASTE_RECORD";
    entityRefs: string[];
    content: string;
    _id?: string | undefined;
    createdAt?: string | undefined;
    updatedAt?: string | undefined;
    confidence?: number | undefined;
    outcome?: string | undefined;
    expiresAt?: string | undefined;
}, {
    storeId: string;
    memoryType: "RECOMMENDATION" | "REJECTION_REASON" | "THRESHOLD_PREFERENCE" | "DATA_QUALITY_ISSUE" | "WASTE_RECORD";
    entityRefs: string[];
    content: string;
    _id?: string | undefined;
    createdAt?: string | undefined;
    updatedAt?: string | undefined;
    confidence?: number | undefined;
    outcome?: string | undefined;
    expiresAt?: string | undefined;
}>;
export type AgentMemory = z.infer<typeof AgentMemorySchema>;
export declare const AuditLogSchema: z.ZodObject<{
    _id: z.ZodOptional<z.ZodString>;
    storeId: z.ZodString;
    runId: z.ZodOptional<z.ZodString>;
    actorType: z.ZodEnum<["SYSTEM", "USER", "AGENT", "LLM"]>;
    actorId: z.ZodOptional<z.ZodString>;
    action: z.ZodString;
    targetType: z.ZodString;
    targetId: z.ZodOptional<z.ZodString>;
    before: z.ZodOptional<z.ZodUnknown>;
    after: z.ZodOptional<z.ZodUnknown>;
    result: z.ZodEnum<["SUCCESS", "FAILURE", "PARTIAL"]>;
    createdAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    createdAt: string;
    storeId: string;
    actorType: "SYSTEM" | "USER" | "AGENT" | "LLM";
    action: string;
    targetType: string;
    result: "SUCCESS" | "FAILURE" | "PARTIAL";
    _id?: string | undefined;
    runId?: string | undefined;
    actorId?: string | undefined;
    targetId?: string | undefined;
    before?: unknown;
    after?: unknown;
}, {
    createdAt: string;
    storeId: string;
    actorType: "SYSTEM" | "USER" | "AGENT" | "LLM";
    action: string;
    targetType: string;
    result: "SUCCESS" | "FAILURE" | "PARTIAL";
    _id?: string | undefined;
    runId?: string | undefined;
    actorId?: string | undefined;
    targetId?: string | undefined;
    before?: unknown;
    after?: unknown;
}>;
export type AuditLog = z.infer<typeof AuditLogSchema>;
export declare const ReportSchema: z.ZodObject<{
    _id: z.ZodOptional<z.ZodString>;
    storeId: z.ZodString;
    runId: z.ZodString;
    generatedAt: z.ZodString;
    topRisks: z.ZodArray<z.ZodObject<{
        batchId: z.ZodString;
        productName: z.ZodString;
        score: z.ZodNumber;
        level: z.ZodEnum<["LOW", "MEDIUM", "HIGH", "CRITICAL", "INSUFFICIENT_DATA"]>;
        summary: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        batchId: string;
        score: number;
        level: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | "INSUFFICIENT_DATA";
        summary: string;
        productName: string;
    }, {
        batchId: string;
        score: number;
        level: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | "INSUFFICIENT_DATA";
        summary: string;
        productName: string;
    }>, "many">;
    proposals: z.ZodArray<z.ZodObject<{
        proposalId: z.ZodString;
        actionType: z.ZodEnum<["PRIORITISE_ROTATION", "INCREASE_VISIBILITY", "MARKDOWN_PROPOSAL", "TRANSFER_PROPOSAL", "REQUEST_INSPECTION", "CONTACT_SUPPLIER", "MARK_FOR_REVIEW"]>;
        title: z.ZodString;
        status: z.ZodEnum<["PENDING_APPROVAL", "APPROVED", "REJECTED", "EXECUTED"]>;
        decision: z.ZodOptional<z.ZodEnum<["APPROVE", "REJECT", "EDIT"]>>;
    }, "strip", z.ZodTypeAny, {
        status: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED";
        actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
        title: string;
        proposalId: string;
        decision?: "APPROVE" | "REJECT" | "EDIT" | undefined;
    }, {
        status: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED";
        actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
        title: string;
        proposalId: string;
        decision?: "APPROVE" | "REJECT" | "EDIT" | undefined;
    }>, "many">;
    unresolvedIssues: z.ZodArray<z.ZodObject<{
        description: z.ZodString;
        severity: z.ZodEnum<["LOW", "MEDIUM", "HIGH"]>;
    }, "strip", z.ZodTypeAny, {
        description: string;
        severity: "LOW" | "MEDIUM" | "HIGH";
    }, {
        description: string;
        severity: "LOW" | "MEDIUM" | "HIGH";
    }>, "many">;
    dataQualityWarnings: z.ZodArray<z.ZodString, "many">;
    auditSummary: z.ZodObject<{
        totalSteps: z.ZodNumber;
        failedSteps: z.ZodNumber;
        retriedSteps: z.ZodNumber;
        approvalsGranted: z.ZodNumber;
        approvalsRejected: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        totalSteps: number;
        failedSteps: number;
        retriedSteps: number;
        approvalsGranted: number;
        approvalsRejected: number;
    }, {
        totalSteps: number;
        failedSteps: number;
        retriedSteps: number;
        approvalsGranted: number;
        approvalsRejected: number;
    }>;
}, "strip", z.ZodTypeAny, {
    storeId: string;
    runId: string;
    generatedAt: string;
    topRisks: {
        batchId: string;
        score: number;
        level: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | "INSUFFICIENT_DATA";
        summary: string;
        productName: string;
    }[];
    proposals: {
        status: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED";
        actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
        title: string;
        proposalId: string;
        decision?: "APPROVE" | "REJECT" | "EDIT" | undefined;
    }[];
    unresolvedIssues: {
        description: string;
        severity: "LOW" | "MEDIUM" | "HIGH";
    }[];
    dataQualityWarnings: string[];
    auditSummary: {
        totalSteps: number;
        failedSteps: number;
        retriedSteps: number;
        approvalsGranted: number;
        approvalsRejected: number;
    };
    _id?: string | undefined;
}, {
    storeId: string;
    runId: string;
    generatedAt: string;
    topRisks: {
        batchId: string;
        score: number;
        level: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | "INSUFFICIENT_DATA";
        summary: string;
        productName: string;
    }[];
    proposals: {
        status: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED";
        actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
        title: string;
        proposalId: string;
        decision?: "APPROVE" | "REJECT" | "EDIT" | undefined;
    }[];
    unresolvedIssues: {
        description: string;
        severity: "LOW" | "MEDIUM" | "HIGH";
    }[];
    dataQualityWarnings: string[];
    auditSummary: {
        totalSteps: number;
        failedSteps: number;
        retriedSteps: number;
        approvalsGranted: number;
        approvalsRejected: number;
    };
    _id?: string | undefined;
}>;
export type Report = z.infer<typeof ReportSchema>;
export declare const ImportPreviewResponseSchema: z.ZodObject<{
    importId: z.ZodString;
    headers: z.ZodArray<z.ZodString, "many">;
    sampleRows: z.ZodArray<z.ZodRecord<z.ZodString, z.ZodString>, "many">;
    totalRows: z.ZodNumber;
    detectedMapping: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodString>>;
}, "strip", z.ZodTypeAny, {
    totalRows: number;
    importId: string;
    headers: string[];
    sampleRows: Record<string, string>[];
    detectedMapping?: Record<string, string> | undefined;
}, {
    totalRows: number;
    importId: string;
    headers: string[];
    sampleRows: Record<string, string>[];
    detectedMapping?: Record<string, string> | undefined;
}>;
export declare const StartRunRequestSchema: z.ZodObject<{
    storeId: z.ZodString;
    trigger: z.ZodDefault<z.ZodEnum<["MANUAL", "SCHEDULED", "RETRY"]>>;
}, "strip", z.ZodTypeAny, {
    storeId: string;
    trigger: "MANUAL" | "SCHEDULED" | "RETRY";
}, {
    storeId: string;
    trigger?: "MANUAL" | "SCHEDULED" | "RETRY" | undefined;
}>;
export declare const StartRunResponseSchema: z.ZodObject<{
    runId: z.ZodString;
    status: z.ZodEnum<["QUEUED", "RUNNING", "WAITING_APPROVAL", "COMPLETED", "FAILED", "CANCELLED"]>;
}, "strip", z.ZodTypeAny, {
    status: "QUEUED" | "RUNNING" | "WAITING_APPROVAL" | "COMPLETED" | "FAILED" | "CANCELLED";
    runId: string;
}, {
    status: "QUEUED" | "RUNNING" | "WAITING_APPROVAL" | "COMPLETED" | "FAILED" | "CANCELLED";
    runId: string;
}>;
export declare const RunStatusResponseSchema: z.ZodObject<{
    run: z.ZodObject<{
        _id: z.ZodOptional<z.ZodString>;
        storeId: z.ZodString;
        status: z.ZodEnum<["QUEUED", "RUNNING", "WAITING_APPROVAL", "COMPLETED", "FAILED", "CANCELLED"]>;
        trigger: z.ZodDefault<z.ZodEnum<["MANUAL", "SCHEDULED", "RETRY"]>>;
        currentStepKey: z.ZodOptional<z.ZodString>;
        startedAt: z.ZodOptional<z.ZodString>;
        completedAt: z.ZodOptional<z.ZodString>;
        summary: z.ZodOptional<z.ZodString>;
        errorSummary: z.ZodOptional<z.ZodString>;
        createdBy: z.ZodOptional<z.ZodString>;
        createdAt: z.ZodOptional<z.ZodString>;
        updatedAt: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        status: "QUEUED" | "RUNNING" | "WAITING_APPROVAL" | "COMPLETED" | "FAILED" | "CANCELLED";
        storeId: string;
        trigger: "MANUAL" | "SCHEDULED" | "RETRY";
        _id?: string | undefined;
        createdAt?: string | undefined;
        updatedAt?: string | undefined;
        completedAt?: string | undefined;
        startedAt?: string | undefined;
        currentStepKey?: string | undefined;
        summary?: string | undefined;
        errorSummary?: string | undefined;
        createdBy?: string | undefined;
    }, {
        status: "QUEUED" | "RUNNING" | "WAITING_APPROVAL" | "COMPLETED" | "FAILED" | "CANCELLED";
        storeId: string;
        _id?: string | undefined;
        createdAt?: string | undefined;
        updatedAt?: string | undefined;
        completedAt?: string | undefined;
        startedAt?: string | undefined;
        trigger?: "MANUAL" | "SCHEDULED" | "RETRY" | undefined;
        currentStepKey?: string | undefined;
        summary?: string | undefined;
        errorSummary?: string | undefined;
        createdBy?: string | undefined;
    }>;
    steps: z.ZodArray<z.ZodObject<{
        _id: z.ZodOptional<z.ZodString>;
        runId: z.ZodString;
        storeId: z.ZodString;
        stepKey: z.ZodString;
        order: z.ZodNumber;
        status: z.ZodEnum<["PENDING", "RUNNING", "COMPLETED", "FAILED", "SKIPPED"]>;
        attempt: z.ZodDefault<z.ZodNumber>;
        inputSummary: z.ZodOptional<z.ZodUnknown>;
        outputRef: z.ZodOptional<z.ZodUnknown>;
        startedAt: z.ZodOptional<z.ZodString>;
        completedAt: z.ZodOptional<z.ZodString>;
        errorCode: z.ZodOptional<z.ZodString>;
        idempotencyKey: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        status: "RUNNING" | "COMPLETED" | "FAILED" | "PENDING" | "SKIPPED";
        storeId: string;
        runId: string;
        stepKey: string;
        order: number;
        attempt: number;
        idempotencyKey: string;
        _id?: string | undefined;
        completedAt?: string | undefined;
        inputSummary?: unknown;
        outputRef?: unknown;
        startedAt?: string | undefined;
        errorCode?: string | undefined;
    }, {
        status: "RUNNING" | "COMPLETED" | "FAILED" | "PENDING" | "SKIPPED";
        storeId: string;
        runId: string;
        stepKey: string;
        order: number;
        idempotencyKey: string;
        _id?: string | undefined;
        completedAt?: string | undefined;
        attempt?: number | undefined;
        inputSummary?: unknown;
        outputRef?: unknown;
        startedAt?: string | undefined;
        errorCode?: string | undefined;
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    run: {
        status: "QUEUED" | "RUNNING" | "WAITING_APPROVAL" | "COMPLETED" | "FAILED" | "CANCELLED";
        storeId: string;
        trigger: "MANUAL" | "SCHEDULED" | "RETRY";
        _id?: string | undefined;
        createdAt?: string | undefined;
        updatedAt?: string | undefined;
        completedAt?: string | undefined;
        startedAt?: string | undefined;
        currentStepKey?: string | undefined;
        summary?: string | undefined;
        errorSummary?: string | undefined;
        createdBy?: string | undefined;
    };
    steps: {
        status: "RUNNING" | "COMPLETED" | "FAILED" | "PENDING" | "SKIPPED";
        storeId: string;
        runId: string;
        stepKey: string;
        order: number;
        attempt: number;
        idempotencyKey: string;
        _id?: string | undefined;
        completedAt?: string | undefined;
        inputSummary?: unknown;
        outputRef?: unknown;
        startedAt?: string | undefined;
        errorCode?: string | undefined;
    }[];
}, {
    run: {
        status: "QUEUED" | "RUNNING" | "WAITING_APPROVAL" | "COMPLETED" | "FAILED" | "CANCELLED";
        storeId: string;
        _id?: string | undefined;
        createdAt?: string | undefined;
        updatedAt?: string | undefined;
        completedAt?: string | undefined;
        startedAt?: string | undefined;
        trigger?: "MANUAL" | "SCHEDULED" | "RETRY" | undefined;
        currentStepKey?: string | undefined;
        summary?: string | undefined;
        errorSummary?: string | undefined;
        createdBy?: string | undefined;
    };
    steps: {
        status: "RUNNING" | "COMPLETED" | "FAILED" | "PENDING" | "SKIPPED";
        storeId: string;
        runId: string;
        stepKey: string;
        order: number;
        idempotencyKey: string;
        _id?: string | undefined;
        completedAt?: string | undefined;
        attempt?: number | undefined;
        inputSummary?: unknown;
        outputRef?: unknown;
        startedAt?: string | undefined;
        errorCode?: string | undefined;
    }[];
}>;
export declare const ProposalListResponseSchema: z.ZodObject<{
    proposals: z.ZodArray<z.ZodObject<{
        _id: z.ZodOptional<z.ZodString>;
        storeId: z.ZodString;
        runId: z.ZodString;
        productId: z.ZodString;
        batchId: z.ZodString;
        actionType: z.ZodEnum<["PRIORITISE_ROTATION", "INCREASE_VISIBILITY", "MARKDOWN_PROPOSAL", "TRANSFER_PROPOSAL", "REQUEST_INSPECTION", "CONTACT_SUPPLIER", "MARK_FOR_REVIEW"]>;
        title: z.ZodString;
        rationale: z.ZodString;
        evidenceRefs: z.ZodArray<z.ZodString, "many">;
        assumptions: z.ZodArray<z.ZodString, "many">;
        expectedImpact: z.ZodOptional<z.ZodString>;
        payload: z.ZodRecord<z.ZodString, z.ZodUnknown>;
        status: z.ZodDefault<z.ZodEnum<["PENDING_APPROVAL", "APPROVED", "REJECTED", "EXECUTED"]>>;
        createdAt: z.ZodOptional<z.ZodString>;
        updatedAt: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        status: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED";
        storeId: string;
        productId: string;
        batchId: string;
        runId: string;
        actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
        title: string;
        rationale: string;
        evidenceRefs: string[];
        assumptions: string[];
        payload: Record<string, unknown>;
        _id?: string | undefined;
        createdAt?: string | undefined;
        updatedAt?: string | undefined;
        expectedImpact?: string | undefined;
    }, {
        storeId: string;
        productId: string;
        batchId: string;
        runId: string;
        actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
        title: string;
        rationale: string;
        evidenceRefs: string[];
        assumptions: string[];
        payload: Record<string, unknown>;
        status?: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED" | undefined;
        _id?: string | undefined;
        createdAt?: string | undefined;
        updatedAt?: string | undefined;
        expectedImpact?: string | undefined;
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    proposals: {
        status: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED";
        storeId: string;
        productId: string;
        batchId: string;
        runId: string;
        actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
        title: string;
        rationale: string;
        evidenceRefs: string[];
        assumptions: string[];
        payload: Record<string, unknown>;
        _id?: string | undefined;
        createdAt?: string | undefined;
        updatedAt?: string | undefined;
        expectedImpact?: string | undefined;
    }[];
}, {
    proposals: {
        storeId: string;
        productId: string;
        batchId: string;
        runId: string;
        actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
        title: string;
        rationale: string;
        evidenceRefs: string[];
        assumptions: string[];
        payload: Record<string, unknown>;
        status?: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED" | undefined;
        _id?: string | undefined;
        createdAt?: string | undefined;
        updatedAt?: string | undefined;
        expectedImpact?: string | undefined;
    }[];
}>;
export declare const ApproveRequestSchema: z.ZodObject<{
    decision: z.ZodEnum<["APPROVE", "REJECT", "EDIT"]>;
    reason: z.ZodOptional<z.ZodString>;
    editedPayload: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
}, "strip", z.ZodTypeAny, {
    decision: "APPROVE" | "REJECT" | "EDIT";
    reason?: string | undefined;
    editedPayload?: Record<string, unknown> | undefined;
}, {
    decision: "APPROVE" | "REJECT" | "EDIT";
    reason?: string | undefined;
    editedPayload?: Record<string, unknown> | undefined;
}>;
export declare const ApproveResponseSchema: z.ZodObject<{
    proposal: z.ZodObject<{
        _id: z.ZodOptional<z.ZodString>;
        storeId: z.ZodString;
        runId: z.ZodString;
        productId: z.ZodString;
        batchId: z.ZodString;
        actionType: z.ZodEnum<["PRIORITISE_ROTATION", "INCREASE_VISIBILITY", "MARKDOWN_PROPOSAL", "TRANSFER_PROPOSAL", "REQUEST_INSPECTION", "CONTACT_SUPPLIER", "MARK_FOR_REVIEW"]>;
        title: z.ZodString;
        rationale: z.ZodString;
        evidenceRefs: z.ZodArray<z.ZodString, "many">;
        assumptions: z.ZodArray<z.ZodString, "many">;
        expectedImpact: z.ZodOptional<z.ZodString>;
        payload: z.ZodRecord<z.ZodString, z.ZodUnknown>;
        status: z.ZodDefault<z.ZodEnum<["PENDING_APPROVAL", "APPROVED", "REJECTED", "EXECUTED"]>>;
        createdAt: z.ZodOptional<z.ZodString>;
        updatedAt: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        status: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED";
        storeId: string;
        productId: string;
        batchId: string;
        runId: string;
        actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
        title: string;
        rationale: string;
        evidenceRefs: string[];
        assumptions: string[];
        payload: Record<string, unknown>;
        _id?: string | undefined;
        createdAt?: string | undefined;
        updatedAt?: string | undefined;
        expectedImpact?: string | undefined;
    }, {
        storeId: string;
        productId: string;
        batchId: string;
        runId: string;
        actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
        title: string;
        rationale: string;
        evidenceRefs: string[];
        assumptions: string[];
        payload: Record<string, unknown>;
        status?: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED" | undefined;
        _id?: string | undefined;
        createdAt?: string | undefined;
        updatedAt?: string | undefined;
        expectedImpact?: string | undefined;
    }>;
    approval: z.ZodObject<{
        _id: z.ZodOptional<z.ZodString>;
        storeId: z.ZodString;
        proposalId: z.ZodString;
        actorId: z.ZodOptional<z.ZodString>;
        decision: z.ZodEnum<["APPROVE", "REJECT", "EDIT"]>;
        reason: z.ZodOptional<z.ZodString>;
        approvedPayload: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
        decidedAt: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        storeId: string;
        proposalId: string;
        decision: "APPROVE" | "REJECT" | "EDIT";
        decidedAt: string;
        _id?: string | undefined;
        actorId?: string | undefined;
        reason?: string | undefined;
        approvedPayload?: Record<string, unknown> | undefined;
    }, {
        storeId: string;
        proposalId: string;
        decision: "APPROVE" | "REJECT" | "EDIT";
        decidedAt: string;
        _id?: string | undefined;
        actorId?: string | undefined;
        reason?: string | undefined;
        approvedPayload?: Record<string, unknown> | undefined;
    }>;
    auditEvent: z.ZodObject<{
        _id: z.ZodOptional<z.ZodString>;
        storeId: z.ZodString;
        runId: z.ZodOptional<z.ZodString>;
        actorType: z.ZodEnum<["SYSTEM", "USER", "AGENT", "LLM"]>;
        actorId: z.ZodOptional<z.ZodString>;
        action: z.ZodString;
        targetType: z.ZodString;
        targetId: z.ZodOptional<z.ZodString>;
        before: z.ZodOptional<z.ZodUnknown>;
        after: z.ZodOptional<z.ZodUnknown>;
        result: z.ZodEnum<["SUCCESS", "FAILURE", "PARTIAL"]>;
        createdAt: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        createdAt: string;
        storeId: string;
        actorType: "SYSTEM" | "USER" | "AGENT" | "LLM";
        action: string;
        targetType: string;
        result: "SUCCESS" | "FAILURE" | "PARTIAL";
        _id?: string | undefined;
        runId?: string | undefined;
        actorId?: string | undefined;
        targetId?: string | undefined;
        before?: unknown;
        after?: unknown;
    }, {
        createdAt: string;
        storeId: string;
        actorType: "SYSTEM" | "USER" | "AGENT" | "LLM";
        action: string;
        targetType: string;
        result: "SUCCESS" | "FAILURE" | "PARTIAL";
        _id?: string | undefined;
        runId?: string | undefined;
        actorId?: string | undefined;
        targetId?: string | undefined;
        before?: unknown;
        after?: unknown;
    }>;
}, "strip", z.ZodTypeAny, {
    proposal: {
        status: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED";
        storeId: string;
        productId: string;
        batchId: string;
        runId: string;
        actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
        title: string;
        rationale: string;
        evidenceRefs: string[];
        assumptions: string[];
        payload: Record<string, unknown>;
        _id?: string | undefined;
        createdAt?: string | undefined;
        updatedAt?: string | undefined;
        expectedImpact?: string | undefined;
    };
    approval: {
        storeId: string;
        proposalId: string;
        decision: "APPROVE" | "REJECT" | "EDIT";
        decidedAt: string;
        _id?: string | undefined;
        actorId?: string | undefined;
        reason?: string | undefined;
        approvedPayload?: Record<string, unknown> | undefined;
    };
    auditEvent: {
        createdAt: string;
        storeId: string;
        actorType: "SYSTEM" | "USER" | "AGENT" | "LLM";
        action: string;
        targetType: string;
        result: "SUCCESS" | "FAILURE" | "PARTIAL";
        _id?: string | undefined;
        runId?: string | undefined;
        actorId?: string | undefined;
        targetId?: string | undefined;
        before?: unknown;
        after?: unknown;
    };
}, {
    proposal: {
        storeId: string;
        productId: string;
        batchId: string;
        runId: string;
        actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
        title: string;
        rationale: string;
        evidenceRefs: string[];
        assumptions: string[];
        payload: Record<string, unknown>;
        status?: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED" | undefined;
        _id?: string | undefined;
        createdAt?: string | undefined;
        updatedAt?: string | undefined;
        expectedImpact?: string | undefined;
    };
    approval: {
        storeId: string;
        proposalId: string;
        decision: "APPROVE" | "REJECT" | "EDIT";
        decidedAt: string;
        _id?: string | undefined;
        actorId?: string | undefined;
        reason?: string | undefined;
        approvedPayload?: Record<string, unknown> | undefined;
    };
    auditEvent: {
        createdAt: string;
        storeId: string;
        actorType: "SYSTEM" | "USER" | "AGENT" | "LLM";
        action: string;
        targetType: string;
        result: "SUCCESS" | "FAILURE" | "PARTIAL";
        _id?: string | undefined;
        runId?: string | undefined;
        actorId?: string | undefined;
        targetId?: string | undefined;
        before?: unknown;
        after?: unknown;
    };
}>;
export declare const ReportResponseSchema: z.ZodObject<{
    report: z.ZodObject<{
        _id: z.ZodOptional<z.ZodString>;
        storeId: z.ZodString;
        runId: z.ZodString;
        generatedAt: z.ZodString;
        topRisks: z.ZodArray<z.ZodObject<{
            batchId: z.ZodString;
            productName: z.ZodString;
            score: z.ZodNumber;
            level: z.ZodEnum<["LOW", "MEDIUM", "HIGH", "CRITICAL", "INSUFFICIENT_DATA"]>;
            summary: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            batchId: string;
            score: number;
            level: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | "INSUFFICIENT_DATA";
            summary: string;
            productName: string;
        }, {
            batchId: string;
            score: number;
            level: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | "INSUFFICIENT_DATA";
            summary: string;
            productName: string;
        }>, "many">;
        proposals: z.ZodArray<z.ZodObject<{
            proposalId: z.ZodString;
            actionType: z.ZodEnum<["PRIORITISE_ROTATION", "INCREASE_VISIBILITY", "MARKDOWN_PROPOSAL", "TRANSFER_PROPOSAL", "REQUEST_INSPECTION", "CONTACT_SUPPLIER", "MARK_FOR_REVIEW"]>;
            title: z.ZodString;
            status: z.ZodEnum<["PENDING_APPROVAL", "APPROVED", "REJECTED", "EXECUTED"]>;
            decision: z.ZodOptional<z.ZodEnum<["APPROVE", "REJECT", "EDIT"]>>;
        }, "strip", z.ZodTypeAny, {
            status: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED";
            actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
            title: string;
            proposalId: string;
            decision?: "APPROVE" | "REJECT" | "EDIT" | undefined;
        }, {
            status: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED";
            actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
            title: string;
            proposalId: string;
            decision?: "APPROVE" | "REJECT" | "EDIT" | undefined;
        }>, "many">;
        unresolvedIssues: z.ZodArray<z.ZodObject<{
            description: z.ZodString;
            severity: z.ZodEnum<["LOW", "MEDIUM", "HIGH"]>;
        }, "strip", z.ZodTypeAny, {
            description: string;
            severity: "LOW" | "MEDIUM" | "HIGH";
        }, {
            description: string;
            severity: "LOW" | "MEDIUM" | "HIGH";
        }>, "many">;
        dataQualityWarnings: z.ZodArray<z.ZodString, "many">;
        auditSummary: z.ZodObject<{
            totalSteps: z.ZodNumber;
            failedSteps: z.ZodNumber;
            retriedSteps: z.ZodNumber;
            approvalsGranted: z.ZodNumber;
            approvalsRejected: z.ZodNumber;
        }, "strip", z.ZodTypeAny, {
            totalSteps: number;
            failedSteps: number;
            retriedSteps: number;
            approvalsGranted: number;
            approvalsRejected: number;
        }, {
            totalSteps: number;
            failedSteps: number;
            retriedSteps: number;
            approvalsGranted: number;
            approvalsRejected: number;
        }>;
    }, "strip", z.ZodTypeAny, {
        storeId: string;
        runId: string;
        generatedAt: string;
        topRisks: {
            batchId: string;
            score: number;
            level: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | "INSUFFICIENT_DATA";
            summary: string;
            productName: string;
        }[];
        proposals: {
            status: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED";
            actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
            title: string;
            proposalId: string;
            decision?: "APPROVE" | "REJECT" | "EDIT" | undefined;
        }[];
        unresolvedIssues: {
            description: string;
            severity: "LOW" | "MEDIUM" | "HIGH";
        }[];
        dataQualityWarnings: string[];
        auditSummary: {
            totalSteps: number;
            failedSteps: number;
            retriedSteps: number;
            approvalsGranted: number;
            approvalsRejected: number;
        };
        _id?: string | undefined;
    }, {
        storeId: string;
        runId: string;
        generatedAt: string;
        topRisks: {
            batchId: string;
            score: number;
            level: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | "INSUFFICIENT_DATA";
            summary: string;
            productName: string;
        }[];
        proposals: {
            status: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED";
            actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
            title: string;
            proposalId: string;
            decision?: "APPROVE" | "REJECT" | "EDIT" | undefined;
        }[];
        unresolvedIssues: {
            description: string;
            severity: "LOW" | "MEDIUM" | "HIGH";
        }[];
        dataQualityWarnings: string[];
        auditSummary: {
            totalSteps: number;
            failedSteps: number;
            retriedSteps: number;
            approvalsGranted: number;
            approvalsRejected: number;
        };
        _id?: string | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    report: {
        storeId: string;
        runId: string;
        generatedAt: string;
        topRisks: {
            batchId: string;
            score: number;
            level: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | "INSUFFICIENT_DATA";
            summary: string;
            productName: string;
        }[];
        proposals: {
            status: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED";
            actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
            title: string;
            proposalId: string;
            decision?: "APPROVE" | "REJECT" | "EDIT" | undefined;
        }[];
        unresolvedIssues: {
            description: string;
            severity: "LOW" | "MEDIUM" | "HIGH";
        }[];
        dataQualityWarnings: string[];
        auditSummary: {
            totalSteps: number;
            failedSteps: number;
            retriedSteps: number;
            approvalsGranted: number;
            approvalsRejected: number;
        };
        _id?: string | undefined;
    };
}, {
    report: {
        storeId: string;
        runId: string;
        generatedAt: string;
        topRisks: {
            batchId: string;
            score: number;
            level: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | "INSUFFICIENT_DATA";
            summary: string;
            productName: string;
        }[];
        proposals: {
            status: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED";
            actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
            title: string;
            proposalId: string;
            decision?: "APPROVE" | "REJECT" | "EDIT" | undefined;
        }[];
        unresolvedIssues: {
            description: string;
            severity: "LOW" | "MEDIUM" | "HIGH";
        }[];
        dataQualityWarnings: string[];
        auditSummary: {
            totalSteps: number;
            failedSteps: number;
            retriedSteps: number;
            approvalsGranted: number;
            approvalsRejected: number;
        };
        _id?: string | undefined;
    };
}>;
export declare const GetInventoryBatchesInputSchema: z.ZodObject<{
    storeId: z.ZodString;
    filters: z.ZodOptional<z.ZodObject<{
        productIds: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
        statuses: z.ZodOptional<z.ZodArray<z.ZodEnum<["ACTIVE", "EXPIRED", "DEPLETED", "ARCHIVED", "TRANSFERRED"]>, "many">>;
        expiryBefore: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        productIds?: string[] | undefined;
        statuses?: ("ACTIVE" | "EXPIRED" | "DEPLETED" | "ARCHIVED" | "TRANSFERRED")[] | undefined;
        expiryBefore?: string | undefined;
    }, {
        productIds?: string[] | undefined;
        statuses?: ("ACTIVE" | "EXPIRED" | "DEPLETED" | "ARCHIVED" | "TRANSFERRED")[] | undefined;
        expiryBefore?: string | undefined;
    }>>;
}, "strip", z.ZodTypeAny, {
    storeId: string;
    filters?: {
        productIds?: string[] | undefined;
        statuses?: ("ACTIVE" | "EXPIRED" | "DEPLETED" | "ARCHIVED" | "TRANSFERRED")[] | undefined;
        expiryBefore?: string | undefined;
    } | undefined;
}, {
    storeId: string;
    filters?: {
        productIds?: string[] | undefined;
        statuses?: ("ACTIVE" | "EXPIRED" | "DEPLETED" | "ARCHIVED" | "TRANSFERRED")[] | undefined;
        expiryBefore?: string | undefined;
    } | undefined;
}>;
export declare const GetInventoryBatchesOutputSchema: z.ZodObject<{
    batches: z.ZodArray<z.ZodObject<{
        _id: z.ZodOptional<z.ZodString>;
        storeId: z.ZodString;
        productId: z.ZodString;
        batchCode: z.ZodString;
        receivedAt: z.ZodString;
        expiryDate: z.ZodOptional<z.ZodString>;
        bestBeforeDate: z.ZodOptional<z.ZodString>;
        quantityReceived: z.ZodNumber;
        quantityAvailable: z.ZodNumber;
        unit: z.ZodString;
        sourceImportId: z.ZodOptional<z.ZodString>;
        status: z.ZodDefault<z.ZodEnum<["ACTIVE", "EXPIRED", "DEPLETED", "ARCHIVED", "TRANSFERRED"]>>;
        createdAt: z.ZodOptional<z.ZodString>;
        updatedAt: z.ZodOptional<z.ZodString>;
    } & {
        product: z.ZodOptional<z.ZodObject<{
            _id: z.ZodOptional<z.ZodString>;
            storeId: z.ZodString;
            sku: z.ZodString;
            name: z.ZodString;
            category: z.ZodString;
            unit: z.ZodString;
            supplierId: z.ZodOptional<z.ZodString>;
            storageLocationId: z.ZodOptional<z.ZodString>;
            createdAt: z.ZodOptional<z.ZodString>;
            updatedAt: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            name: string;
            storeId: string;
            sku: string;
            category: string;
            unit: string;
            _id?: string | undefined;
            createdAt?: string | undefined;
            updatedAt?: string | undefined;
            supplierId?: string | undefined;
            storageLocationId?: string | undefined;
        }, {
            name: string;
            storeId: string;
            sku: string;
            category: string;
            unit: string;
            _id?: string | undefined;
            createdAt?: string | undefined;
            updatedAt?: string | undefined;
            supplierId?: string | undefined;
            storageLocationId?: string | undefined;
        }>>;
    }, "strip", z.ZodTypeAny, {
        status: "ACTIVE" | "EXPIRED" | "DEPLETED" | "ARCHIVED" | "TRANSFERRED";
        storeId: string;
        unit: string;
        productId: string;
        batchCode: string;
        receivedAt: string;
        quantityReceived: number;
        quantityAvailable: number;
        _id?: string | undefined;
        createdAt?: string | undefined;
        updatedAt?: string | undefined;
        expiryDate?: string | undefined;
        bestBeforeDate?: string | undefined;
        sourceImportId?: string | undefined;
        product?: {
            name: string;
            storeId: string;
            sku: string;
            category: string;
            unit: string;
            _id?: string | undefined;
            createdAt?: string | undefined;
            updatedAt?: string | undefined;
            supplierId?: string | undefined;
            storageLocationId?: string | undefined;
        } | undefined;
    }, {
        storeId: string;
        unit: string;
        productId: string;
        batchCode: string;
        receivedAt: string;
        quantityReceived: number;
        quantityAvailable: number;
        status?: "ACTIVE" | "EXPIRED" | "DEPLETED" | "ARCHIVED" | "TRANSFERRED" | undefined;
        _id?: string | undefined;
        createdAt?: string | undefined;
        updatedAt?: string | undefined;
        expiryDate?: string | undefined;
        bestBeforeDate?: string | undefined;
        sourceImportId?: string | undefined;
        product?: {
            name: string;
            storeId: string;
            sku: string;
            category: string;
            unit: string;
            _id?: string | undefined;
            createdAt?: string | undefined;
            updatedAt?: string | undefined;
            supplierId?: string | undefined;
            storageLocationId?: string | undefined;
        } | undefined;
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    batches: {
        status: "ACTIVE" | "EXPIRED" | "DEPLETED" | "ARCHIVED" | "TRANSFERRED";
        storeId: string;
        unit: string;
        productId: string;
        batchCode: string;
        receivedAt: string;
        quantityReceived: number;
        quantityAvailable: number;
        _id?: string | undefined;
        createdAt?: string | undefined;
        updatedAt?: string | undefined;
        expiryDate?: string | undefined;
        bestBeforeDate?: string | undefined;
        sourceImportId?: string | undefined;
        product?: {
            name: string;
            storeId: string;
            sku: string;
            category: string;
            unit: string;
            _id?: string | undefined;
            createdAt?: string | undefined;
            updatedAt?: string | undefined;
            supplierId?: string | undefined;
            storageLocationId?: string | undefined;
        } | undefined;
    }[];
}, {
    batches: {
        storeId: string;
        unit: string;
        productId: string;
        batchCode: string;
        receivedAt: string;
        quantityReceived: number;
        quantityAvailable: number;
        status?: "ACTIVE" | "EXPIRED" | "DEPLETED" | "ARCHIVED" | "TRANSFERRED" | undefined;
        _id?: string | undefined;
        createdAt?: string | undefined;
        updatedAt?: string | undefined;
        expiryDate?: string | undefined;
        bestBeforeDate?: string | undefined;
        sourceImportId?: string | undefined;
        product?: {
            name: string;
            storeId: string;
            sku: string;
            category: string;
            unit: string;
            _id?: string | undefined;
            createdAt?: string | undefined;
            updatedAt?: string | undefined;
            supplierId?: string | undefined;
            storageLocationId?: string | undefined;
        } | undefined;
    }[];
}>;
export declare const GetSalesVelocityInputSchema: z.ZodObject<{
    storeId: z.ZodString;
    productIds: z.ZodArray<z.ZodString, "many">;
    windowDays: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    storeId: string;
    productIds: string[];
    windowDays: number;
}, {
    storeId: string;
    productIds: string[];
    windowDays?: number | undefined;
}>;
export declare const GetSalesVelocityOutputSchema: z.ZodObject<{
    velocities: z.ZodArray<z.ZodObject<{
        productId: z.ZodString;
        avgDailySales: z.ZodNumber;
        sampleSize: z.ZodNumber;
        windowDays: z.ZodNumber;
        hasZeroSales: z.ZodBoolean;
    }, "strip", z.ZodTypeAny, {
        productId: string;
        windowDays: number;
        avgDailySales: number;
        sampleSize: number;
        hasZeroSales: boolean;
    }, {
        productId: string;
        windowDays: number;
        avgDailySales: number;
        sampleSize: number;
        hasZeroSales: boolean;
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    velocities: {
        productId: string;
        windowDays: number;
        avgDailySales: number;
        sampleSize: number;
        hasZeroSales: boolean;
    }[];
}, {
    velocities: {
        productId: string;
        windowDays: number;
        avgDailySales: number;
        sampleSize: number;
        hasZeroSales: boolean;
    }[];
}>;
export declare const GetStorageReadingsInputSchema: z.ZodObject<{
    storeId: z.ZodString;
    locationIds: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    timeRange: z.ZodOptional<z.ZodObject<{
        from: z.ZodString;
        to: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        from: string;
        to: string;
    }, {
        from: string;
        to: string;
    }>>;
}, "strip", z.ZodTypeAny, {
    storeId: string;
    locationIds?: string[] | undefined;
    timeRange?: {
        from: string;
        to: string;
    } | undefined;
}, {
    storeId: string;
    locationIds?: string[] | undefined;
    timeRange?: {
        from: string;
        to: string;
    } | undefined;
}>;
export declare const GetStorageReadingsOutputSchema: z.ZodObject<{
    readings: z.ZodArray<z.ZodObject<{
        _id: z.ZodOptional<z.ZodString>;
        storeId: z.ZodString;
        locationId: z.ZodString;
        recordedAt: z.ZodString;
        temperatureC: z.ZodOptional<z.ZodNumber>;
        humidityPct: z.ZodOptional<z.ZodNumber>;
        source: z.ZodDefault<z.ZodEnum<["MANUAL", "SENSOR", "IMPORT", "SIMULATED"]>>;
        qualityStatus: z.ZodDefault<z.ZodEnum<["GOOD", "QUESTIONABLE", "BAD", "MISSING"]>>;
        createdAt: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        storeId: string;
        locationId: string;
        recordedAt: string;
        source: "MANUAL" | "SENSOR" | "IMPORT" | "SIMULATED";
        qualityStatus: "GOOD" | "QUESTIONABLE" | "BAD" | "MISSING";
        _id?: string | undefined;
        createdAt?: string | undefined;
        temperatureC?: number | undefined;
        humidityPct?: number | undefined;
    }, {
        storeId: string;
        locationId: string;
        recordedAt: string;
        _id?: string | undefined;
        createdAt?: string | undefined;
        temperatureC?: number | undefined;
        humidityPct?: number | undefined;
        source?: "MANUAL" | "SENSOR" | "IMPORT" | "SIMULATED" | undefined;
        qualityStatus?: "GOOD" | "QUESTIONABLE" | "BAD" | "MISSING" | undefined;
    }>, "many">;
    coverage: z.ZodObject<{
        locationsWithData: z.ZodNumber;
        totalLocations: z.ZodNumber;
        gapHours: z.ZodNumber;
    }, "strip", z.ZodTypeAny, {
        locationsWithData: number;
        totalLocations: number;
        gapHours: number;
    }, {
        locationsWithData: number;
        totalLocations: number;
        gapHours: number;
    }>;
}, "strip", z.ZodTypeAny, {
    readings: {
        storeId: string;
        locationId: string;
        recordedAt: string;
        source: "MANUAL" | "SENSOR" | "IMPORT" | "SIMULATED";
        qualityStatus: "GOOD" | "QUESTIONABLE" | "BAD" | "MISSING";
        _id?: string | undefined;
        createdAt?: string | undefined;
        temperatureC?: number | undefined;
        humidityPct?: number | undefined;
    }[];
    coverage: {
        locationsWithData: number;
        totalLocations: number;
        gapHours: number;
    };
}, {
    readings: {
        storeId: string;
        locationId: string;
        recordedAt: string;
        _id?: string | undefined;
        createdAt?: string | undefined;
        temperatureC?: number | undefined;
        humidityPct?: number | undefined;
        source?: "MANUAL" | "SENSOR" | "IMPORT" | "SIMULATED" | undefined;
        qualityStatus?: "GOOD" | "QUESTIONABLE" | "BAD" | "MISSING" | undefined;
    }[];
    coverage: {
        locationsWithData: number;
        totalLocations: number;
        gapHours: number;
    };
}>;
export declare const CalculateBatchRiskInputSchema: z.ZodObject<{
    batchId: z.ZodString;
    factorConfig: z.ZodOptional<z.ZodObject<{
        expiryWindowDays: z.ZodOptional<z.ZodNumber>;
        stockCoverTargetDays: z.ZodOptional<z.ZodNumber>;
        weights: z.ZodEffects<z.ZodObject<{
            expiry: z.ZodNumber;
            stockCover: z.ZodNumber;
            stockAge: z.ZodNumber;
            storage: z.ZodNumber;
        }, "strip", z.ZodTypeAny, {
            expiry: number;
            stockCover: number;
            stockAge: number;
            storage: number;
        }, {
            expiry: number;
            stockCover: number;
            stockAge: number;
            storage: number;
        }>, {
            expiry: number;
            stockCover: number;
            stockAge: number;
            storage: number;
        }, {
            expiry: number;
            stockCover: number;
            stockAge: number;
            storage: number;
        }>;
    }, "strip", z.ZodTypeAny, {
        weights: {
            expiry: number;
            stockCover: number;
            stockAge: number;
            storage: number;
        };
        expiryWindowDays?: number | undefined;
        stockCoverTargetDays?: number | undefined;
    }, {
        weights: {
            expiry: number;
            stockCover: number;
            stockAge: number;
            storage: number;
        };
        expiryWindowDays?: number | undefined;
        stockCoverTargetDays?: number | undefined;
    }>>;
}, "strip", z.ZodTypeAny, {
    batchId: string;
    factorConfig?: {
        weights: {
            expiry: number;
            stockCover: number;
            stockAge: number;
            storage: number;
        };
        expiryWindowDays?: number | undefined;
        stockCoverTargetDays?: number | undefined;
    } | undefined;
}, {
    batchId: string;
    factorConfig?: {
        weights: {
            expiry: number;
            stockCover: number;
            stockAge: number;
            storage: number;
        };
        expiryWindowDays?: number | undefined;
        stockCoverTargetDays?: number | undefined;
    } | undefined;
}>;
export declare const CalculateBatchRiskOutputSchema: z.ZodObject<{
    assessment: z.ZodObject<{
        _id: z.ZodOptional<z.ZodString>;
        storeId: z.ZodString;
        runId: z.ZodString;
        productId: z.ZodString;
        batchId: z.ZodString;
        score: z.ZodNullable<z.ZodNumber>;
        level: z.ZodEnum<["LOW", "MEDIUM", "HIGH", "CRITICAL", "INSUFFICIENT_DATA"]>;
        factors: z.ZodArray<z.ZodObject<{
            name: z.ZodString;
            value: z.ZodNumber;
            contribution: z.ZodNumber;
            sourceRecordIds: z.ZodArray<z.ZodString, "many">;
            explanation: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            value: number;
            name: string;
            contribution: number;
            sourceRecordIds: string[];
            explanation?: string | undefined;
        }, {
            value: number;
            name: string;
            contribution: number;
            sourceRecordIds: string[];
            explanation?: string | undefined;
        }>, "many">;
        confidence: z.ZodEnum<["HIGH", "MEDIUM", "LOW"]>;
        limitations: z.ZodArray<z.ZodString, "many">;
        assessedAt: z.ZodString;
        modelVersion: z.ZodDefault<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        storeId: string;
        productId: string;
        batchId: string;
        runId: string;
        score: number | null;
        level: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | "INSUFFICIENT_DATA";
        factors: {
            value: number;
            name: string;
            contribution: number;
            sourceRecordIds: string[];
            explanation?: string | undefined;
        }[];
        confidence: "LOW" | "MEDIUM" | "HIGH";
        limitations: string[];
        assessedAt: string;
        modelVersion: string;
        _id?: string | undefined;
    }, {
        storeId: string;
        productId: string;
        batchId: string;
        runId: string;
        score: number | null;
        level: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | "INSUFFICIENT_DATA";
        factors: {
            value: number;
            name: string;
            contribution: number;
            sourceRecordIds: string[];
            explanation?: string | undefined;
        }[];
        confidence: "LOW" | "MEDIUM" | "HIGH";
        limitations: string[];
        assessedAt: string;
        _id?: string | undefined;
        modelVersion?: string | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    assessment: {
        storeId: string;
        productId: string;
        batchId: string;
        runId: string;
        score: number | null;
        level: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | "INSUFFICIENT_DATA";
        factors: {
            value: number;
            name: string;
            contribution: number;
            sourceRecordIds: string[];
            explanation?: string | undefined;
        }[];
        confidence: "LOW" | "MEDIUM" | "HIGH";
        limitations: string[];
        assessedAt: string;
        modelVersion: string;
        _id?: string | undefined;
    };
}, {
    assessment: {
        storeId: string;
        productId: string;
        batchId: string;
        runId: string;
        score: number | null;
        level: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | "INSUFFICIENT_DATA";
        factors: {
            value: number;
            name: string;
            contribution: number;
            sourceRecordIds: string[];
            explanation?: string | undefined;
        }[];
        confidence: "LOW" | "MEDIUM" | "HIGH";
        limitations: string[];
        assessedAt: string;
        _id?: string | undefined;
        modelVersion?: string | undefined;
    };
}>;
export declare const GetPriorDecisionsInputSchema: z.ZodObject<{
    storeId: z.ZodString;
    productId: z.ZodOptional<z.ZodString>;
    batchId: z.ZodOptional<z.ZodString>;
    limit: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    storeId: string;
    limit: number;
    productId?: string | undefined;
    batchId?: string | undefined;
}, {
    storeId: string;
    productId?: string | undefined;
    batchId?: string | undefined;
    limit?: number | undefined;
}>;
export declare const GetPriorDecisionsOutputSchema: z.ZodObject<{
    decisions: z.ZodArray<z.ZodObject<{
        proposal: z.ZodObject<{
            _id: z.ZodOptional<z.ZodString>;
            storeId: z.ZodString;
            runId: z.ZodString;
            productId: z.ZodString;
            batchId: z.ZodString;
            actionType: z.ZodEnum<["PRIORITISE_ROTATION", "INCREASE_VISIBILITY", "MARKDOWN_PROPOSAL", "TRANSFER_PROPOSAL", "REQUEST_INSPECTION", "CONTACT_SUPPLIER", "MARK_FOR_REVIEW"]>;
            title: z.ZodString;
            rationale: z.ZodString;
            evidenceRefs: z.ZodArray<z.ZodString, "many">;
            assumptions: z.ZodArray<z.ZodString, "many">;
            expectedImpact: z.ZodOptional<z.ZodString>;
            payload: z.ZodRecord<z.ZodString, z.ZodUnknown>;
            status: z.ZodDefault<z.ZodEnum<["PENDING_APPROVAL", "APPROVED", "REJECTED", "EXECUTED"]>>;
            createdAt: z.ZodOptional<z.ZodString>;
            updatedAt: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            status: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED";
            storeId: string;
            productId: string;
            batchId: string;
            runId: string;
            actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
            title: string;
            rationale: string;
            evidenceRefs: string[];
            assumptions: string[];
            payload: Record<string, unknown>;
            _id?: string | undefined;
            createdAt?: string | undefined;
            updatedAt?: string | undefined;
            expectedImpact?: string | undefined;
        }, {
            storeId: string;
            productId: string;
            batchId: string;
            runId: string;
            actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
            title: string;
            rationale: string;
            evidenceRefs: string[];
            assumptions: string[];
            payload: Record<string, unknown>;
            status?: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED" | undefined;
            _id?: string | undefined;
            createdAt?: string | undefined;
            updatedAt?: string | undefined;
            expectedImpact?: string | undefined;
        }>;
        approval: z.ZodOptional<z.ZodObject<{
            _id: z.ZodOptional<z.ZodString>;
            storeId: z.ZodString;
            proposalId: z.ZodString;
            actorId: z.ZodOptional<z.ZodString>;
            decision: z.ZodEnum<["APPROVE", "REJECT", "EDIT"]>;
            reason: z.ZodOptional<z.ZodString>;
            approvedPayload: z.ZodOptional<z.ZodRecord<z.ZodString, z.ZodUnknown>>;
            decidedAt: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            storeId: string;
            proposalId: string;
            decision: "APPROVE" | "REJECT" | "EDIT";
            decidedAt: string;
            _id?: string | undefined;
            actorId?: string | undefined;
            reason?: string | undefined;
            approvedPayload?: Record<string, unknown> | undefined;
        }, {
            storeId: string;
            proposalId: string;
            decision: "APPROVE" | "REJECT" | "EDIT";
            decidedAt: string;
            _id?: string | undefined;
            actorId?: string | undefined;
            reason?: string | undefined;
            approvedPayload?: Record<string, unknown> | undefined;
        }>>;
        memory: z.ZodOptional<z.ZodObject<{
            _id: z.ZodOptional<z.ZodString>;
            storeId: z.ZodString;
            memoryType: z.ZodEnum<["RECOMMENDATION", "REJECTION_REASON", "THRESHOLD_PREFERENCE", "DATA_QUALITY_ISSUE", "WASTE_RECORD"]>;
            entityRefs: z.ZodArray<z.ZodString, "many">;
            content: z.ZodString;
            outcome: z.ZodOptional<z.ZodString>;
            confidence: z.ZodOptional<z.ZodNumber>;
            createdAt: z.ZodOptional<z.ZodString>;
            updatedAt: z.ZodOptional<z.ZodString>;
            expiresAt: z.ZodOptional<z.ZodString>;
        }, "strip", z.ZodTypeAny, {
            storeId: string;
            memoryType: "RECOMMENDATION" | "REJECTION_REASON" | "THRESHOLD_PREFERENCE" | "DATA_QUALITY_ISSUE" | "WASTE_RECORD";
            entityRefs: string[];
            content: string;
            _id?: string | undefined;
            createdAt?: string | undefined;
            updatedAt?: string | undefined;
            confidence?: number | undefined;
            outcome?: string | undefined;
            expiresAt?: string | undefined;
        }, {
            storeId: string;
            memoryType: "RECOMMENDATION" | "REJECTION_REASON" | "THRESHOLD_PREFERENCE" | "DATA_QUALITY_ISSUE" | "WASTE_RECORD";
            entityRefs: string[];
            content: string;
            _id?: string | undefined;
            createdAt?: string | undefined;
            updatedAt?: string | undefined;
            confidence?: number | undefined;
            outcome?: string | undefined;
            expiresAt?: string | undefined;
        }>>;
    }, "strip", z.ZodTypeAny, {
        proposal: {
            status: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED";
            storeId: string;
            productId: string;
            batchId: string;
            runId: string;
            actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
            title: string;
            rationale: string;
            evidenceRefs: string[];
            assumptions: string[];
            payload: Record<string, unknown>;
            _id?: string | undefined;
            createdAt?: string | undefined;
            updatedAt?: string | undefined;
            expectedImpact?: string | undefined;
        };
        approval?: {
            storeId: string;
            proposalId: string;
            decision: "APPROVE" | "REJECT" | "EDIT";
            decidedAt: string;
            _id?: string | undefined;
            actorId?: string | undefined;
            reason?: string | undefined;
            approvedPayload?: Record<string, unknown> | undefined;
        } | undefined;
        memory?: {
            storeId: string;
            memoryType: "RECOMMENDATION" | "REJECTION_REASON" | "THRESHOLD_PREFERENCE" | "DATA_QUALITY_ISSUE" | "WASTE_RECORD";
            entityRefs: string[];
            content: string;
            _id?: string | undefined;
            createdAt?: string | undefined;
            updatedAt?: string | undefined;
            confidence?: number | undefined;
            outcome?: string | undefined;
            expiresAt?: string | undefined;
        } | undefined;
    }, {
        proposal: {
            storeId: string;
            productId: string;
            batchId: string;
            runId: string;
            actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
            title: string;
            rationale: string;
            evidenceRefs: string[];
            assumptions: string[];
            payload: Record<string, unknown>;
            status?: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED" | undefined;
            _id?: string | undefined;
            createdAt?: string | undefined;
            updatedAt?: string | undefined;
            expectedImpact?: string | undefined;
        };
        approval?: {
            storeId: string;
            proposalId: string;
            decision: "APPROVE" | "REJECT" | "EDIT";
            decidedAt: string;
            _id?: string | undefined;
            actorId?: string | undefined;
            reason?: string | undefined;
            approvedPayload?: Record<string, unknown> | undefined;
        } | undefined;
        memory?: {
            storeId: string;
            memoryType: "RECOMMENDATION" | "REJECTION_REASON" | "THRESHOLD_PREFERENCE" | "DATA_QUALITY_ISSUE" | "WASTE_RECORD";
            entityRefs: string[];
            content: string;
            _id?: string | undefined;
            createdAt?: string | undefined;
            updatedAt?: string | undefined;
            confidence?: number | undefined;
            outcome?: string | undefined;
            expiresAt?: string | undefined;
        } | undefined;
    }>, "many">;
}, "strip", z.ZodTypeAny, {
    decisions: {
        proposal: {
            status: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED";
            storeId: string;
            productId: string;
            batchId: string;
            runId: string;
            actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
            title: string;
            rationale: string;
            evidenceRefs: string[];
            assumptions: string[];
            payload: Record<string, unknown>;
            _id?: string | undefined;
            createdAt?: string | undefined;
            updatedAt?: string | undefined;
            expectedImpact?: string | undefined;
        };
        approval?: {
            storeId: string;
            proposalId: string;
            decision: "APPROVE" | "REJECT" | "EDIT";
            decidedAt: string;
            _id?: string | undefined;
            actorId?: string | undefined;
            reason?: string | undefined;
            approvedPayload?: Record<string, unknown> | undefined;
        } | undefined;
        memory?: {
            storeId: string;
            memoryType: "RECOMMENDATION" | "REJECTION_REASON" | "THRESHOLD_PREFERENCE" | "DATA_QUALITY_ISSUE" | "WASTE_RECORD";
            entityRefs: string[];
            content: string;
            _id?: string | undefined;
            createdAt?: string | undefined;
            updatedAt?: string | undefined;
            confidence?: number | undefined;
            outcome?: string | undefined;
            expiresAt?: string | undefined;
        } | undefined;
    }[];
}, {
    decisions: {
        proposal: {
            storeId: string;
            productId: string;
            batchId: string;
            runId: string;
            actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
            title: string;
            rationale: string;
            evidenceRefs: string[];
            assumptions: string[];
            payload: Record<string, unknown>;
            status?: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED" | undefined;
            _id?: string | undefined;
            createdAt?: string | undefined;
            updatedAt?: string | undefined;
            expectedImpact?: string | undefined;
        };
        approval?: {
            storeId: string;
            proposalId: string;
            decision: "APPROVE" | "REJECT" | "EDIT";
            decidedAt: string;
            _id?: string | undefined;
            actorId?: string | undefined;
            reason?: string | undefined;
            approvedPayload?: Record<string, unknown> | undefined;
        } | undefined;
        memory?: {
            storeId: string;
            memoryType: "RECOMMENDATION" | "REJECTION_REASON" | "THRESHOLD_PREFERENCE" | "DATA_QUALITY_ISSUE" | "WASTE_RECORD";
            entityRefs: string[];
            content: string;
            _id?: string | undefined;
            createdAt?: string | undefined;
            updatedAt?: string | undefined;
            confidence?: number | undefined;
            outcome?: string | undefined;
            expiresAt?: string | undefined;
        } | undefined;
    }[];
}>;
export declare const CreateActionProposalInputSchema: z.ZodObject<{
    storeId: z.ZodString;
    runId: z.ZodString;
    productId: z.ZodString;
    batchId: z.ZodString;
    actionType: z.ZodEnum<["PRIORITISE_ROTATION", "INCREASE_VISIBILITY", "MARKDOWN_PROPOSAL", "TRANSFER_PROPOSAL", "REQUEST_INSPECTION", "CONTACT_SUPPLIER", "MARK_FOR_REVIEW"]>;
    title: z.ZodString;
    rationale: z.ZodString;
    evidenceRefs: z.ZodArray<z.ZodString, "many">;
    assumptions: z.ZodArray<z.ZodString, "many">;
    expectedImpact: z.ZodOptional<z.ZodString>;
    payload: z.ZodRecord<z.ZodString, z.ZodUnknown>;
}, "strip", z.ZodTypeAny, {
    storeId: string;
    productId: string;
    batchId: string;
    runId: string;
    actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
    title: string;
    rationale: string;
    evidenceRefs: string[];
    assumptions: string[];
    payload: Record<string, unknown>;
    expectedImpact?: string | undefined;
}, {
    storeId: string;
    productId: string;
    batchId: string;
    runId: string;
    actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
    title: string;
    rationale: string;
    evidenceRefs: string[];
    assumptions: string[];
    payload: Record<string, unknown>;
    expectedImpact?: string | undefined;
}>;
export declare const CreateActionProposalOutputSchema: z.ZodObject<{
    proposal: z.ZodObject<{
        _id: z.ZodOptional<z.ZodString>;
        storeId: z.ZodString;
        runId: z.ZodString;
        productId: z.ZodString;
        batchId: z.ZodString;
        actionType: z.ZodEnum<["PRIORITISE_ROTATION", "INCREASE_VISIBILITY", "MARKDOWN_PROPOSAL", "TRANSFER_PROPOSAL", "REQUEST_INSPECTION", "CONTACT_SUPPLIER", "MARK_FOR_REVIEW"]>;
        title: z.ZodString;
        rationale: z.ZodString;
        evidenceRefs: z.ZodArray<z.ZodString, "many">;
        assumptions: z.ZodArray<z.ZodString, "many">;
        expectedImpact: z.ZodOptional<z.ZodString>;
        payload: z.ZodRecord<z.ZodString, z.ZodUnknown>;
        status: z.ZodDefault<z.ZodEnum<["PENDING_APPROVAL", "APPROVED", "REJECTED", "EXECUTED"]>>;
        createdAt: z.ZodOptional<z.ZodString>;
        updatedAt: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        status: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED";
        storeId: string;
        productId: string;
        batchId: string;
        runId: string;
        actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
        title: string;
        rationale: string;
        evidenceRefs: string[];
        assumptions: string[];
        payload: Record<string, unknown>;
        _id?: string | undefined;
        createdAt?: string | undefined;
        updatedAt?: string | undefined;
        expectedImpact?: string | undefined;
    }, {
        storeId: string;
        productId: string;
        batchId: string;
        runId: string;
        actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
        title: string;
        rationale: string;
        evidenceRefs: string[];
        assumptions: string[];
        payload: Record<string, unknown>;
        status?: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED" | undefined;
        _id?: string | undefined;
        createdAt?: string | undefined;
        updatedAt?: string | undefined;
        expectedImpact?: string | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    proposal: {
        status: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED";
        storeId: string;
        productId: string;
        batchId: string;
        runId: string;
        actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
        title: string;
        rationale: string;
        evidenceRefs: string[];
        assumptions: string[];
        payload: Record<string, unknown>;
        _id?: string | undefined;
        createdAt?: string | undefined;
        updatedAt?: string | undefined;
        expectedImpact?: string | undefined;
    };
}, {
    proposal: {
        storeId: string;
        productId: string;
        batchId: string;
        runId: string;
        actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
        title: string;
        rationale: string;
        evidenceRefs: string[];
        assumptions: string[];
        payload: Record<string, unknown>;
        status?: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED" | undefined;
        _id?: string | undefined;
        createdAt?: string | undefined;
        updatedAt?: string | undefined;
        expectedImpact?: string | undefined;
    };
}>;
export declare const SubmitForApprovalInputSchema: z.ZodObject<{
    proposalId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    proposalId: string;
}, {
    proposalId: string;
}>;
export declare const SubmitForApprovalOutputSchema: z.ZodObject<{
    proposal: z.ZodObject<{
        _id: z.ZodOptional<z.ZodString>;
        storeId: z.ZodString;
        runId: z.ZodString;
        productId: z.ZodString;
        batchId: z.ZodString;
        actionType: z.ZodEnum<["PRIORITISE_ROTATION", "INCREASE_VISIBILITY", "MARKDOWN_PROPOSAL", "TRANSFER_PROPOSAL", "REQUEST_INSPECTION", "CONTACT_SUPPLIER", "MARK_FOR_REVIEW"]>;
        title: z.ZodString;
        rationale: z.ZodString;
        evidenceRefs: z.ZodArray<z.ZodString, "many">;
        assumptions: z.ZodArray<z.ZodString, "many">;
        expectedImpact: z.ZodOptional<z.ZodString>;
        payload: z.ZodRecord<z.ZodString, z.ZodUnknown>;
        status: z.ZodDefault<z.ZodEnum<["PENDING_APPROVAL", "APPROVED", "REJECTED", "EXECUTED"]>>;
        createdAt: z.ZodOptional<z.ZodString>;
        updatedAt: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        status: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED";
        storeId: string;
        productId: string;
        batchId: string;
        runId: string;
        actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
        title: string;
        rationale: string;
        evidenceRefs: string[];
        assumptions: string[];
        payload: Record<string, unknown>;
        _id?: string | undefined;
        createdAt?: string | undefined;
        updatedAt?: string | undefined;
        expectedImpact?: string | undefined;
    }, {
        storeId: string;
        productId: string;
        batchId: string;
        runId: string;
        actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
        title: string;
        rationale: string;
        evidenceRefs: string[];
        assumptions: string[];
        payload: Record<string, unknown>;
        status?: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED" | undefined;
        _id?: string | undefined;
        createdAt?: string | undefined;
        updatedAt?: string | undefined;
        expectedImpact?: string | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    proposal: {
        status: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED";
        storeId: string;
        productId: string;
        batchId: string;
        runId: string;
        actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
        title: string;
        rationale: string;
        evidenceRefs: string[];
        assumptions: string[];
        payload: Record<string, unknown>;
        _id?: string | undefined;
        createdAt?: string | undefined;
        updatedAt?: string | undefined;
        expectedImpact?: string | undefined;
    };
}, {
    proposal: {
        storeId: string;
        productId: string;
        batchId: string;
        runId: string;
        actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
        title: string;
        rationale: string;
        evidenceRefs: string[];
        assumptions: string[];
        payload: Record<string, unknown>;
        status?: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED" | undefined;
        _id?: string | undefined;
        createdAt?: string | undefined;
        updatedAt?: string | undefined;
        expectedImpact?: string | undefined;
    };
}>;
export declare const RecordApprovedActionInputSchema: z.ZodObject<{
    proposalId: z.ZodString;
    approvalId: z.ZodString;
    idempotencyKey: z.ZodString;
}, "strip", z.ZodTypeAny, {
    idempotencyKey: string;
    proposalId: string;
    approvalId: string;
}, {
    idempotencyKey: string;
    proposalId: string;
    approvalId: string;
}>;
export declare const RecordApprovedActionOutputSchema: z.ZodObject<{
    actionRecord: z.ZodObject<{
        proposalId: z.ZodString;
        executedAt: z.ZodString;
        result: z.ZodEnum<["SUCCESS", "FAILURE"]>;
    }, "strip", z.ZodTypeAny, {
        proposalId: string;
        result: "SUCCESS" | "FAILURE";
        executedAt: string;
    }, {
        proposalId: string;
        result: "SUCCESS" | "FAILURE";
        executedAt: string;
    }>;
    auditEvent: z.ZodObject<{
        _id: z.ZodOptional<z.ZodString>;
        storeId: z.ZodString;
        runId: z.ZodOptional<z.ZodString>;
        actorType: z.ZodEnum<["SYSTEM", "USER", "AGENT", "LLM"]>;
        actorId: z.ZodOptional<z.ZodString>;
        action: z.ZodString;
        targetType: z.ZodString;
        targetId: z.ZodOptional<z.ZodString>;
        before: z.ZodOptional<z.ZodUnknown>;
        after: z.ZodOptional<z.ZodUnknown>;
        result: z.ZodEnum<["SUCCESS", "FAILURE", "PARTIAL"]>;
        createdAt: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        createdAt: string;
        storeId: string;
        actorType: "SYSTEM" | "USER" | "AGENT" | "LLM";
        action: string;
        targetType: string;
        result: "SUCCESS" | "FAILURE" | "PARTIAL";
        _id?: string | undefined;
        runId?: string | undefined;
        actorId?: string | undefined;
        targetId?: string | undefined;
        before?: unknown;
        after?: unknown;
    }, {
        createdAt: string;
        storeId: string;
        actorType: "SYSTEM" | "USER" | "AGENT" | "LLM";
        action: string;
        targetType: string;
        result: "SUCCESS" | "FAILURE" | "PARTIAL";
        _id?: string | undefined;
        runId?: string | undefined;
        actorId?: string | undefined;
        targetId?: string | undefined;
        before?: unknown;
        after?: unknown;
    }>;
}, "strip", z.ZodTypeAny, {
    auditEvent: {
        createdAt: string;
        storeId: string;
        actorType: "SYSTEM" | "USER" | "AGENT" | "LLM";
        action: string;
        targetType: string;
        result: "SUCCESS" | "FAILURE" | "PARTIAL";
        _id?: string | undefined;
        runId?: string | undefined;
        actorId?: string | undefined;
        targetId?: string | undefined;
        before?: unknown;
        after?: unknown;
    };
    actionRecord: {
        proposalId: string;
        result: "SUCCESS" | "FAILURE";
        executedAt: string;
    };
}, {
    auditEvent: {
        createdAt: string;
        storeId: string;
        actorType: "SYSTEM" | "USER" | "AGENT" | "LLM";
        action: string;
        targetType: string;
        result: "SUCCESS" | "FAILURE" | "PARTIAL";
        _id?: string | undefined;
        runId?: string | undefined;
        actorId?: string | undefined;
        targetId?: string | undefined;
        before?: unknown;
        after?: unknown;
    };
    actionRecord: {
        proposalId: string;
        result: "SUCCESS" | "FAILURE";
        executedAt: string;
    };
}>;
export declare const BuildRunReportInputSchema: z.ZodObject<{
    runId: z.ZodString;
}, "strip", z.ZodTypeAny, {
    runId: string;
}, {
    runId: string;
}>;
export declare const BuildRunReportOutputSchema: z.ZodObject<{
    report: z.ZodObject<{
        _id: z.ZodOptional<z.ZodString>;
        storeId: z.ZodString;
        runId: z.ZodString;
        generatedAt: z.ZodString;
        topRisks: z.ZodArray<z.ZodObject<{
            batchId: z.ZodString;
            productName: z.ZodString;
            score: z.ZodNumber;
            level: z.ZodEnum<["LOW", "MEDIUM", "HIGH", "CRITICAL", "INSUFFICIENT_DATA"]>;
            summary: z.ZodString;
        }, "strip", z.ZodTypeAny, {
            batchId: string;
            score: number;
            level: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | "INSUFFICIENT_DATA";
            summary: string;
            productName: string;
        }, {
            batchId: string;
            score: number;
            level: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | "INSUFFICIENT_DATA";
            summary: string;
            productName: string;
        }>, "many">;
        proposals: z.ZodArray<z.ZodObject<{
            proposalId: z.ZodString;
            actionType: z.ZodEnum<["PRIORITISE_ROTATION", "INCREASE_VISIBILITY", "MARKDOWN_PROPOSAL", "TRANSFER_PROPOSAL", "REQUEST_INSPECTION", "CONTACT_SUPPLIER", "MARK_FOR_REVIEW"]>;
            title: z.ZodString;
            status: z.ZodEnum<["PENDING_APPROVAL", "APPROVED", "REJECTED", "EXECUTED"]>;
            decision: z.ZodOptional<z.ZodEnum<["APPROVE", "REJECT", "EDIT"]>>;
        }, "strip", z.ZodTypeAny, {
            status: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED";
            actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
            title: string;
            proposalId: string;
            decision?: "APPROVE" | "REJECT" | "EDIT" | undefined;
        }, {
            status: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED";
            actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
            title: string;
            proposalId: string;
            decision?: "APPROVE" | "REJECT" | "EDIT" | undefined;
        }>, "many">;
        unresolvedIssues: z.ZodArray<z.ZodObject<{
            description: z.ZodString;
            severity: z.ZodEnum<["LOW", "MEDIUM", "HIGH"]>;
        }, "strip", z.ZodTypeAny, {
            description: string;
            severity: "LOW" | "MEDIUM" | "HIGH";
        }, {
            description: string;
            severity: "LOW" | "MEDIUM" | "HIGH";
        }>, "many">;
        dataQualityWarnings: z.ZodArray<z.ZodString, "many">;
        auditSummary: z.ZodObject<{
            totalSteps: z.ZodNumber;
            failedSteps: z.ZodNumber;
            retriedSteps: z.ZodNumber;
            approvalsGranted: z.ZodNumber;
            approvalsRejected: z.ZodNumber;
        }, "strip", z.ZodTypeAny, {
            totalSteps: number;
            failedSteps: number;
            retriedSteps: number;
            approvalsGranted: number;
            approvalsRejected: number;
        }, {
            totalSteps: number;
            failedSteps: number;
            retriedSteps: number;
            approvalsGranted: number;
            approvalsRejected: number;
        }>;
    }, "strip", z.ZodTypeAny, {
        storeId: string;
        runId: string;
        generatedAt: string;
        topRisks: {
            batchId: string;
            score: number;
            level: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | "INSUFFICIENT_DATA";
            summary: string;
            productName: string;
        }[];
        proposals: {
            status: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED";
            actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
            title: string;
            proposalId: string;
            decision?: "APPROVE" | "REJECT" | "EDIT" | undefined;
        }[];
        unresolvedIssues: {
            description: string;
            severity: "LOW" | "MEDIUM" | "HIGH";
        }[];
        dataQualityWarnings: string[];
        auditSummary: {
            totalSteps: number;
            failedSteps: number;
            retriedSteps: number;
            approvalsGranted: number;
            approvalsRejected: number;
        };
        _id?: string | undefined;
    }, {
        storeId: string;
        runId: string;
        generatedAt: string;
        topRisks: {
            batchId: string;
            score: number;
            level: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | "INSUFFICIENT_DATA";
            summary: string;
            productName: string;
        }[];
        proposals: {
            status: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED";
            actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
            title: string;
            proposalId: string;
            decision?: "APPROVE" | "REJECT" | "EDIT" | undefined;
        }[];
        unresolvedIssues: {
            description: string;
            severity: "LOW" | "MEDIUM" | "HIGH";
        }[];
        dataQualityWarnings: string[];
        auditSummary: {
            totalSteps: number;
            failedSteps: number;
            retriedSteps: number;
            approvalsGranted: number;
            approvalsRejected: number;
        };
        _id?: string | undefined;
    }>;
}, "strip", z.ZodTypeAny, {
    report: {
        storeId: string;
        runId: string;
        generatedAt: string;
        topRisks: {
            batchId: string;
            score: number;
            level: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | "INSUFFICIENT_DATA";
            summary: string;
            productName: string;
        }[];
        proposals: {
            status: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED";
            actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
            title: string;
            proposalId: string;
            decision?: "APPROVE" | "REJECT" | "EDIT" | undefined;
        }[];
        unresolvedIssues: {
            description: string;
            severity: "LOW" | "MEDIUM" | "HIGH";
        }[];
        dataQualityWarnings: string[];
        auditSummary: {
            totalSteps: number;
            failedSteps: number;
            retriedSteps: number;
            approvalsGranted: number;
            approvalsRejected: number;
        };
        _id?: string | undefined;
    };
}, {
    report: {
        storeId: string;
        runId: string;
        generatedAt: string;
        topRisks: {
            batchId: string;
            score: number;
            level: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" | "INSUFFICIENT_DATA";
            summary: string;
            productName: string;
        }[];
        proposals: {
            status: "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "EXECUTED";
            actionType: "PRIORITISE_ROTATION" | "INCREASE_VISIBILITY" | "MARKDOWN_PROPOSAL" | "TRANSFER_PROPOSAL" | "REQUEST_INSPECTION" | "CONTACT_SUPPLIER" | "MARK_FOR_REVIEW";
            title: string;
            proposalId: string;
            decision?: "APPROVE" | "REJECT" | "EDIT" | undefined;
        }[];
        unresolvedIssues: {
            description: string;
            severity: "LOW" | "MEDIUM" | "HIGH";
        }[];
        dataQualityWarnings: string[];
        auditSummary: {
            totalSteps: number;
            failedSteps: number;
            retriedSteps: number;
            approvalsGranted: number;
            approvalsRejected: number;
        };
        _id?: string | undefined;
    };
}>;
export type RiskLevel = z.infer<typeof RiskLevelSchema>;
export type Confidence = z.infer<typeof ConfidenceSchema>;
export type ApprovalDecision = z.infer<typeof ApprovalDecisionSchema>;
export type ProposalStatus = z.infer<typeof ProposalStatusSchema>;
export type ActionType = z.infer<typeof ActionTypeSchema>;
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
//# sourceMappingURL=index.d.ts.map