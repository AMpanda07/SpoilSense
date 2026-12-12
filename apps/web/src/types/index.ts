// Re-export types from contracts package
export type * from "@spoilsense/contracts";

// UI types
export interface Product {
  _id: string;
  name: string;
  category: string;
  sku: string;
  unit: string;
  costPrice?: number;
  recommendedPrice?: number;
}

export interface Batch {
  _id: string;
  batchCode: string;
  productId: string;
  quantityAvailable: number;
  quantityReceived: number;
  receivedAt: string;
  expiryDate?: string;
  bestBeforeDate?: string;
  status: string;
  product?: Product;
}

export interface RiskLevel {
  level: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW" | "INSUFFICIENT_DATA";
  score: number;
  confidence: string;
}

export interface Proposal {
  _id: string;
  actionType: string;
  title: string;
  rationale: string;
  assumptions: string[];
  expectedImpact: string;
  status: string;
  createdAt: string;
}

export interface AgentRun {
  _id: string;
  storeId: string;
  status: "QUEUED" | "RUNNING" | "WAITING_APPROVAL" | "COMPLETED" | "FAILED" | "CANCELLED";
  startedAt?: string;
  completedAt?: string;
  currentStepKey?: string;
  summary?: string;
  errorSummary?: string;
}