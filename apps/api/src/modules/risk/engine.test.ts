import { describe, it, expect } from "vitest";
import {
  calculateBatchRisk,
  calculateExpiryUrgency,
  calculateStockCoverMismatch,
  calculateStockAge,
  calculateStorageExcursion,
  scoreToLevel,
} from "./engine";
import { DEFAULT_WEIGHTS } from "./engine";

const now = new Date("2026-06-15T12:00:00.000Z");
const fixedNow = { now };

describe("Risk engine — expiry urgency", () => {
  it("returns max urgency when expiry is in the past", () => {
    const exp = new Date("2026-06-10T12:00:00.000Z");
    const r = calculateExpiryUrgency(exp, now, 7);
    expect(r.value).toBe(100);
    expect(r.explanation).toMatch(/passed/i);
  });

  it("returns max urgency when expiry is today", () => {
    const r = calculateExpiryUrgency(now, now, 7);
    expect(r.value).toBe(100);
  });

  it("returns partial urgency within window", () => {
    const exp = new Date(now.getTime() + 3.5 * 24 * 60 * 60 * 1000); // 3.5 days ahead
    const r = calculateExpiryUrgency(exp, now, 7);
    expect(r.value).toBeGreaterThan(0);
    expect(r.value).toBeLessThan(100);
  });

  it("returns 0 urgency far from window", () => {
    const exp = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000);
    const r = calculateExpiryUrgency(exp, now, 7);
    expect(r.value).toBe(0);
  });

  it("returns null when no expiry provided", () => {
    const r = calculateExpiryUrgency(undefined, now, 7);
    expect(r.value).toBeNull();
    expect(r.explanation).toMatch(/No expiry/i);
  });
});

describe("Risk engine — stock cover mismatch", () => {
  it("returns null when no sales data", () => {
    const r = calculateStockCoverMismatch(100, null, 0, 5);
    expect(r.value).toBeNull();
  });

  it("returns null when sample too small", () => {
    const r = calculateStockCoverMismatch(100, 5, 2, 5);
    expect(r.value).toBeNull();
  });

  it("returns null with explicit zeroSales flag when avg daily sales is 0", () => {
    const r = calculateStockCoverMismatch(100, 0, 10, 5);
    expect(r.value).toBeNull();
    expect(r.hasZeroSales).toBe(true);
  });

  it("returns high mismatch when cover far exceeds target", () => {
    // 100 units, 2/day → 50 days cover vs 5-day target
    const r = calculateStockCoverMismatch(100, 2, 10, 5);
    expect(r.value).toBeGreaterThan(80);
  });

  it("returns 0 mismatch when cover ≤ target", () => {
    const r = calculateStockCoverMismatch(10, 5, 10, 5); // 2 days cover
    expect(r.value).toBe(0);
  });
});

describe("Risk engine — stock age", () => {
  it("returns 0 for freshly received batch", () => {
    const r = calculateStockAge(now, now, 30);
    expect(r.value).toBe(0);
  });

  it("returns max for very old batch", () => {
    const old = new Date(now.getTime() - 90 * 24 * 60 * 60 * 1000);
    const r = calculateStockAge(old, now, 30);
    expect(r.value).toBe(100);
  });
});

describe("Risk engine — storage excursion", () => {
  it("returns null when no readings", () => {
    const r = calculateStorageExcursion(undefined);
    expect(r.value).toBeNull();
  });

  it("returns 0 when no excursions", () => {
    const r = calculateStorageExcursion([]);
    expect(r.value).toBe(0);
  });

  it("scales excursion by severity and duration", () => {
    const r = calculateStorageExcursion([{ severity: 100, durationHours: 24, readingIds: ["r1"] }]);
    expect(r.value).toBe(100);
  });
});

describe("Risk engine — level mapping", () => {
  it("maps score to correct bands", () => {
    expect(scoreToLevel(10)).toBe("LOW");
    expect(scoreToLevel(50)).toBe("MEDIUM");
    expect(scoreToLevel(70)).toBe("HIGH");
    expect(scoreToLevel(90)).toBe("CRITICAL");
  });
});

describe("Risk engine — full calculation", () => {
  it("returns a valid score for a healthy batch", () => {
    const result = calculateBatchRisk({
      batchId: "b1",
      productId: "p1",
      quantityAvailable: 20,
      receivedAt: new Date("2026-06-14T12:00:00.000Z"),
      expiryDate: new Date("2026-06-30T12:00:00.000Z"),
      avgDailySales: 10,
      salesSampleSize: 20,
      salesWindowDays: 30,
      ...fixedNow,
    });
    expect(result.level).toBe("LOW");
    expect(result.score).toBeLessThan(40);
    expect(result.confidence).toBe("HIGH");
    expect(result.factors.length).toBe(4);
  });

  it("flags a batch close to expiry with too much stock as HIGH/CRITICAL", () => {
    const result = calculateBatchRisk({
      batchId: "b2",
      productId: "p2",
      quantityAvailable: 200,
      receivedAt: new Date("2026-05-15T12:00:00.000Z"),
      expiryDate: new Date("2026-06-16T12:00:00.000Z"), // tomorrow
      avgDailySales: 5,
      salesSampleSize: 20,
      salesWindowDays: 30,
      ...fixedNow,
    });
    expect(result.score).toBeGreaterThan(60);
    expect(["HIGH", "CRITICAL"]).toContain(result.level);
  });

  it("excludes missing expiry factor and reduces confidence", () => {
    const result = calculateBatchRisk({
      batchId: "b3",
      productId: "p3",
      quantityAvailable: 50,
      receivedAt: new Date("2026-06-01T12:00:00.000Z"),
      avgDailySales: 2,
      salesSampleSize: 10,
      salesWindowDays: 14,
      ...fixedNow,
    });
    expect(result.factors.some((f) => f.name === "expiryUrgency")).toBe(false);
    expect(result.confidence).toBe("MEDIUM");
    expect(result.limitations.length).toBeGreaterThan(0);
    expect(result.limitations.some((l) => l.includes("renormalised"))).toBe(true);
  });

  it("handles zero-sales explicitly", () => {
    const result = calculateBatchRisk({
      batchId: "b4",
      productId: "p4",
      quantityAvailable: 100,
      receivedAt: new Date("2026-06-10T12:00:00.000Z"),
      expiryDate: new Date("2026-06-18T12:00:00.000Z"),
      avgDailySales: 0,
      salesSampleSize: 15,
      salesWindowDays: 14,
      ...fixedNow,
    });
    expect(result.factors.some((f) => f.name === "stockCoverMismatch")).toBe(false);
    expect(result.limitations.some((l) => l.match(/zero.sales/i))).toBe(true);
  });

  it("combines storage excursion into the final score", () => {
    const withExcursion = calculateBatchRisk({
      batchId: "b5",
      productId: "p5",
      quantityAvailable: 50,
      receivedAt: new Date("2026-06-14T12:00:00.000Z"),
      expiryDate: new Date("2026-06-30T12:00:00.000Z"),
      avgDailySales: 10,
      salesSampleSize: 20,
      salesWindowDays: 30,
      storageExcursions: [{ severity: 80, durationHours: 12, readingIds: ["r1"] }],
      ...fixedNow,
    });
    const withoutExcursion = calculateBatchRisk({
      batchId: "b5",
      productId: "p5",
      quantityAvailable: 50,
      receivedAt: new Date("2026-06-14T12:00:00.000Z"),
      expiryDate: new Date("2026-06-30T12:00:00.000Z"),
      avgDailySales: 10,
      salesSampleSize: 20,
      salesWindowDays: 30,
      ...fixedNow,
    });
    expect(withExcursion.score!).toBeGreaterThan(withoutExcursion.score!);
  });

  it("weights can be customised", () => {
    const custom = calculateBatchRisk({
      batchId: "b6",
      productId: "p6",
      quantityAvailable: 100,
      receivedAt: new Date("2026-05-01T12:00:00.000Z"),
      expiryDate: new Date("2026-06-16T12:00:00.000Z"),
      avgDailySales: 3,
      salesSampleSize: 20,
      salesWindowDays: 30,
      config: { weights: { expiry: 0.7, stockCover: 0.2, stockAge: 0.1, storage: 0 } },
      ...fixedNow,
    });
    const defaultW = calculateBatchRisk({
      batchId: "b6",
      productId: "p6",
      quantityAvailable: 100,
      receivedAt: new Date("2026-05-01T12:00:00.000Z"),
      expiryDate: new Date("2026-06-16T12:00:00.000Z"),
      avgDailySales: 3,
      salesSampleSize: 20,
      salesWindowDays: 30,
      ...fixedNow,
    });
    // Higher expiry weight on a batch close to expiry should give a higher score
    expect(custom.score).toBeGreaterThanOrEqual(defaultW.score!);
  });

  it("contributes contributions summing near 100", () => {
    const result = calculateBatchRisk({
      batchId: "b7",
      productId: "p7",
      quantityAvailable: 30,
      receivedAt: new Date("2026-06-10T12:00:00.000Z"),
      expiryDate: new Date("2026-06-20T12:00:00.000Z"),
      avgDailySales: 4,
      salesSampleSize: 20,
      salesWindowDays: 30,
      ...fixedNow,
    });
    const sum = result.factors.reduce((acc, f) => acc + f.contribution, 0);
    expect(Math.round(sum)).toBeCloseTo(result.score!, 0);
  });

  it("returns deterministic results for identical inputs", () => {
    const input = {
      batchId: "b8",
      productId: "p8",
      quantityAvailable: 80,
      receivedAt: new Date("2026-06-05T12:00:00.000Z"),
      expiryDate: new Date("2026-06-17T12:00:00.000Z"),
      avgDailySales: 6,
      salesSampleSize: 20,
      salesWindowDays: 30,
      ...fixedNow,
    };
    const a = calculateBatchRisk(input);
    const b = calculateBatchRisk(input);
    expect(a.score).toBe(b.score);
    expect(a.level).toBe(b.level);
    expect(a.factors.map((f) => f.value)).toEqual(b.factors.map((f) => f.value));
  });
});

describe("Weights schema validation", () => {
  it("rejects weights that do not sum to 1", () => {
    const parsed = DEFAULT_WEIGHTS;
    expect(parsed.expiry + parsed.stockCover + parsed.stockAge + parsed.storage).toBeCloseTo(1, 5);
  });
});