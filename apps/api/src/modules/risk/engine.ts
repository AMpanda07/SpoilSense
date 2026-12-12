import { z } from "zod";
import {
  RiskWeightsSchema,
  type RiskWeights,
  type RiskFactor,
  type RiskLevel,
  type Confidence,
} from "@spoilsense/contracts";

/**
 * Deterministic Risk Engine for SPOIL-SENSE
 *
 * Pure functions. No I/O. No LLM. Fully testable.
 * Missing factors are excluded and weights renormalised; confidence drops.
 * If no meaningful inputs exist, returns INSUFFICIENT_DATA.
 */

export const DEFAULT_WEIGHTS: RiskWeights = {
  expiry: 0.4,
  stockCover: 0.3,
  stockAge: 0.2,
  storage: 0.1,
};

export const DEFAULT_EXPIRY_WINDOW_DAYS = 7;
export const DEFAULT_STOCK_COVER_TARGET_DAYS = 5;
export const DEFAULT_STOCK_AGE_CAP_DAYS = 30;

export interface RiskEngineInput {
  batchId: string;
  productId: string;
  quantityAvailable: number;
  receivedAt: Date;
  expiryDate?: Date;
  bestBeforeDate?: Date;
  avgDailySales?: number | null;
  salesSampleSize?: number;
  salesWindowDays?: number;
  storageExcursions?: Array<{
    severity: number; // 0-100 normalised
    durationHours: number;
    readingIds: string[];
  }>;
  config?: {
    expiryWindowDays?: number;
    stockCoverTargetDays?: number;
    stockAgeCapDays?: number;
    weights?: Partial<RiskWeights>;
  };
  now?: Date;
}

export interface RiskEngineResult {
  batchId: string;
  productId: string;
  score: number | null;
  level: RiskLevel;
  factors: RiskFactor[];
  confidence: Confidence;
  limitations: string[];
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.max(0, Math.min(1, value));
}

function normaliseTo100(value: number): number {
  return clamp01(value) * 100;
}

function daysBetween(from: Date, to: Date): number {
  return (to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24);
}

/* ============================================================
 * Factor calculations — each returns 0..100 normalised or null if missing
 * ============================================================ */

export function calculateExpiryUrgency(
  expiry: Date | undefined,
  now: Date,
  windowDays: number
): { value: number | null; sourceRecordIds: string[]; explanation: string } {
  if (!expiry) {
    return {
      value: null,
      sourceRecordIds: [],
      explanation: "No expiry/best-before date on batch; factor excluded.",
    };
  }
  const daysLeft = Math.ceil(daysBetween(now, expiry));
  // 0 days or negative → max urgency; windowDays → zero urgency
  const urgency = 1 - clamp01(daysLeft / windowDays);
  return {
    value: normaliseTo100(urgency),
    sourceRecordIds: [],
    explanation:
      daysLeft < 0
        ? `Batch expiry passed ${Math.abs(daysLeft)} day(s) ago → maximum urgency.`
        : daysLeft === 0
          ? "Batch expires today → maximum urgency."
          : `Batch expires in ${daysLeft} day(s) within a ${windowDays}-day urgency window → ${(urgency * 100).toFixed(0)}% urgency.`,
  };
}

export function calculateStockCoverMismatch(
  quantityAvailable: number,
  avgDailySales: number | null | undefined,
  sampleSize: number | undefined,
  targetDays: number,
  minSampleSize = 3
): { value: number | null; explanation: string; hasZeroSales: boolean } {
  if (
    avgDailySales === null ||
    avgDailySales === undefined ||
    sampleSize === undefined ||
    sampleSize < minSampleSize
  ) {
    return {
      value: null,
      explanation:
        avgDailySales === null || avgDailySales === undefined
          ? "No sales data available; stock-cover factor excluded."
          : `Sales history too short (${sampleSize} data points, need ≥${minSampleSize}); stock-cover factor excluded.`,
      hasZeroSales: false,
    };
  }
  if (avgDailySales === 0) {
    return {
      value: null,
      explanation:
        "Zero sales recorded in window; stock-cover cannot be estimated (stock is not moving). Flagged separately.",
      hasZeroSales: true,
    };
  }
  const daysOfCover = quantityAvailable / avgDailySales;
  // If cover is at/under target, no mismatch → 0. If cover is much longer than target, high.
  // E.g., target=5, cover=15 → (15-5)/15 = 0.667
  const mismatch = clamp01((daysOfCover - targetDays) / Math.max(daysOfCover, 1));
  return {
    value: normaliseTo100(mismatch),
    explanation: `Estimated ${daysOfCover.toFixed(1)} days of stock vs. ${targetDays}-day target → ${(mismatch * 100).toFixed(0)}% mismatch.`,
    hasZeroSales: false,
  };
}

export function calculateStockAge(
  receivedAt: Date,
  now: Date,
  capDays: number
): { value: number; explanation: string } {
  const age = Math.max(0, daysBetween(receivedAt, now));
  const value = clamp01(age / capDays);
  return {
    value: normaliseTo100(value),
    explanation: `Batch held for ${age.toFixed(1)} day(s) (cap ${capDays}d) → ${(value * 100).toFixed(0)}% age factor.`,
  };
}

export function calculateStorageExcursion(
  excursions: Array<{ severity: number; durationHours: number; readingIds: string[] }> | undefined
): { value: number | null; sourceRecordIds: string[]; explanation: string } {
  if (!excursions || excursions.length === 0) {
    return {
      value: null,
      sourceRecordIds: [],
      explanation: "No storage readings available; excursion factor excluded.",
    };
  }
  // Weighted max by duration: pick the most severe, scaled by duration (cap at 24h)
  let worst = 0;
  let totalIds: string[] = [];
  for (const ex of excursions) {
    const durationFactor = clamp01(ex.durationHours / 24);
    const combined = clamp01(ex.severity / 100) * (0.5 + 0.5 * durationFactor);
    worst = Math.max(worst, combined);
    totalIds = totalIds.concat(ex.readingIds);
  }
  return {
    value: normaliseTo100(worst),
    sourceRecordIds: totalIds,
    explanation:
      worst > 0
        ? `${excursions.length} storage excursion(s) detected; worst combined severity ${(worst * 100).toFixed(0)}%.`
        : "Storage readings present but no excursions.",
  };
}

/* ============================================================
 * Level & confidence
 * ============================================================ */

export function scoreToLevel(score: number, thresholds?: { high: number; critical: number; medium: number }): RiskLevel {
  const t = thresholds ?? { medium: 40, high: 65, critical: 85 };
  if (score >= t.critical) return "CRITICAL";
  if (score >= t.high) return "HIGH";
  if (score >= t.medium) return "MEDIUM";
  return "LOW";
}

export function confidenceFromFactors(factors: RiskFactor[]): Confidence {
  const available = factors.filter((f) => f.value !== null).length;
  const expected = 4;
  if (available === expected) return "HIGH";
  if (available >= 2) return "MEDIUM";
  return "LOW";
}

/* ============================================================
 * Main entry — pure, deterministic
 * ============================================================ */

export function calculateBatchRisk(input: RiskEngineInput): RiskEngineResult {
  const now = input.now ?? new Date();
  const cfg = {
    expiryWindowDays: input.config?.expiryWindowDays ?? DEFAULT_EXPIRY_WINDOW_DAYS,
    stockCoverTargetDays: input.config?.stockCoverTargetDays ?? DEFAULT_STOCK_COVER_TARGET_DAYS,
    stockAgeCapDays: input.config?.stockAgeCapDays ?? DEFAULT_STOCK_AGE_CAP_DAYS,
    weights: { ...DEFAULT_WEIGHTS, ...(input.config?.weights ?? {}) },
  };

  const factors: RiskFactor[] = [];
  const limitations: string[] = [];
  const weights: RiskWeights = {
    expiry: cfg.weights.expiry,
    stockCover: cfg.weights.stockCover,
    stockAge: cfg.weights.stockAge,
    storage: cfg.weights.storage,
  };

  // 1. Expiry urgency
  const expiryCalc = calculateExpiryUrgency(
    input.expiryDate ?? input.bestBeforeDate,
    now,
    cfg.expiryWindowDays
  );
  if (expiryCalc.value !== null) {
    factors.push({
      name: "expiryUrgency",
      value: expiryCalc.value,
      contribution: 0,
      sourceRecordIds: expiryCalc.sourceRecordIds,
      explanation: expiryCalc.explanation,
    });
  } else {
    limitations.push("Expiry/best-before date missing on batch.");
  }

  // 2. Stock cover mismatch
  const coverCalc = calculateStockCoverMismatch(
    input.quantityAvailable,
    input.avgDailySales,
    input.salesSampleSize,
    cfg.stockCoverTargetDays
  );
  if (coverCalc.value !== null) {
    factors.push({
      name: "stockCoverMismatch",
      value: coverCalc.value,
      contribution: 0,
      sourceRecordIds: [],
      explanation: coverCalc.explanation,
    });
  } else {
    limitations.push(coverCalc.explanation);
    if (coverCalc.hasZeroSales) {
      limitations.push("Zero-sales condition: stock is not moving; treat as a standalone warning.");
    }
  }

  // 3. Stock age — always available (receivedAt is required on Batch)
  const ageCalc = calculateStockAge(input.receivedAt, now, cfg.stockAgeCapDays);
  factors.push({
    name: "stockAge",
    value: ageCalc.value,
    contribution: 0,
    sourceRecordIds: [],
    explanation: ageCalc.explanation,
  });

  // 4. Storage excursion
  const storageCalc = calculateStorageExcursion(input.storageExcursions);
  if (storageCalc.value !== null) {
    factors.push({
      name: "storageExcursion",
      value: storageCalc.value,
      contribution: 0,
      sourceRecordIds: storageCalc.sourceRecordIds,
      explanation: storageCalc.explanation,
    });
  } else {
    limitations.push("No reliable storage readings for this batch's location.");
  }

  // All meaningful inputs missing → only stockAge available, but that is still
  // meaningful. If literally nothing, return INSUFFICIENT_DATA.
  if (factors.length === 0) {
    return {
      batchId: input.batchId,
      productId: input.productId,
      score: null,
      level: "INSUFFICIENT_DATA",
      factors: [],
      confidence: "LOW",
      limitations: ["No data available to compute risk."],
    };
  }

  // Renormalise weights over available factors
  const factorWeights: Record<string, number> = {
    expiryUrgency: weights.expiry,
    stockCoverMismatch: weights.stockCover,
    stockAge: weights.stockAge,
    storageExcursion: weights.storage,
  };

  let totalWeight = 0;
  let weightedSum = 0;
  for (const f of factors) {
    const w = factorWeights[f.name];
    if (w && w > 0) {
      weightedSum += f.value * w;
      totalWeight += w;
    }
  }

  const score = totalWeight > 0 ? Math.round((weightedSum / totalWeight) * 100) / 100 : null;
  const level = scoreToLevel(score ?? 0);
  const confidence = confidenceFromFactors(factors);

  // Fill contributions (share of total score)
  for (const f of factors) {
    const w = factorWeights[f.name] ?? 0;
    f.contribution = totalWeight > 0 ? Math.round(((f.value * w) / totalWeight) * 100) / 100 : 0;
  }

  if (limitations.length > 0) {
    limitations.unshift(
      `Score computed over ${factors.length}/4 factors with renormalised weights — reduced confidence.`
    );
  }

  return {
    batchId: input.batchId,
    productId: input.productId,
    score,
    level,
    factors,
    confidence,
    limitations,
  };
}

// Validate weights helper used by tests & import
export const ValidateWeightsSchema = RiskWeightsSchema;

export type { RiskFactor, RiskLevel, Confidence };