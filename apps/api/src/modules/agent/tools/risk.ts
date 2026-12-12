import {
  CalculateBatchRiskInputSchema,
  CalculateBatchRiskOutputSchema,
  CalculateBatchRiskInput,
  CalculateBatchRiskOutput,
} from "@spoilsense/contracts";
import { calculateBatchRisk, type RiskEngineInput } from "../../risk/engine";
import Batch from "../../../models/Batch";
import Product from "../../../models/Product";
import { getSalesVelocity } from "./sales";
import { getStorageReadings } from "./sensors";

/**
 * Typed tool: calculate_batch_risk
 * Side effect: none (deterministic engine)
 *
 * Wraps the pure risk engine with data retrieval from other tools.
 */
export async function calculateBatchRiskForBatch(input: CalculateBatchRiskInput): Promise<CalculateBatchRiskOutput> {
  const parsed = CalculateBatchRiskInputSchema.parse(input);

  const batch = await Batch.findOne({ _id: parsed.batchId }).lean();
  if (!batch) throw new Error(`Batch not found: ${parsed.batchId}`);

  const product = await Product.findOne({ _id: batch.productId, storeId: batch.storeId }).lean();

  // Fetch sales velocity
  const sales = await getSalesVelocity({
    storeId: String(batch.storeId),
    productIds: [String(batch.productId)],
    windowDays: 30,
  });
  const velocity = sales.velocities[0];

  // Fetch recent storage readings for this batch's product location
  let storageExcursions: RiskEngineInput["storageExcursions"] | undefined;
  try {
    const readings = await getStorageReadings({
      storeId: String(batch.storeId),
      timeRange: {
        from: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
        to: new Date().toISOString(),
      },
    });

    // Filter readings relevant to this batch's storage location
    const locationId = product?.storageLocationId ? String(product.storageLocationId) : null;
    const relevant = locationId
      ? readings.readings.filter((r) => r.locationId === locationId)
      : readings.readings;

    // Derive excursions (temperature > 8°C or humidity > 85% for chilled storage, for demo purposes)
    const excursionReadings = relevant.filter(
      (r) =>
        r.qualityStatus === "GOOD" &&
        ((r.temperatureC !== undefined && r.temperatureC > 8) || (r.humidityPct !== undefined && r.humidityPct > 85))
    );

    if (excursionReadings.length > 0) {
      // Group into contiguous excursions (readings within 3 hours are treated as one event)
      const grouped: typeof excursionReadings[] = [];
      for (const reading of excursionReadings) {
        const t = new Date(reading.recordedAt).getTime();
        const lastGroup = grouped[grouped.length - 1];
        if (lastGroup) {
          const lastT = new Date(lastGroup[lastGroup.length - 1].recordedAt).getTime();
          if (t - lastT < 3 * 60 * 60 * 1000) {
            lastGroup.push(reading);
            continue;
          }
        }
        grouped.push([reading]);
      }

      storageExcursions = grouped.map((group) => {
        const avgTemp = group.reduce((a, r) => a + (r.temperatureC ?? 0), 0) / group.length;
        const avgHum = group.reduce((a, r) => a + (r.humidityPct ?? 0), 0) / group.length;
        // Simple severity: normalised to 0..100 based on how far above threshold
        const tempSeverity = avgTemp > 8 ? Math.min(100, ((avgTemp - 8) / 12) * 100) : 0;
        const humSeverity = avgHum > 85 ? Math.min(100, ((avgHum - 85) / 15) * 100) : 0;
        const severity = Math.max(tempSeverity, humSeverity);
        const startTime = new Date(group[0].recordedAt).getTime();
        const endTime = new Date(group[group.length - 1].recordedAt).getTime();
        return {
          severity,
          durationHours: Math.max(1, (endTime - startTime) / (1000 * 60 * 60)),
          readingIds: group.map((g) => String(g._id)),
        };
      });
    }
  } catch {
    // Sensors unavailable → continue without storage factor
    storageExcursions = undefined;
  }

  // Category-specific config
  const category = product?.category ?? "general";
  const categoryExpiryWindow: Record<string, number> = {
    "fruits-vegetables": 5,
    dairy: 5,
    bakery: 3,
    "meat-seafood": 3,
    general: 7,
  };
  const categoryCoverTarget: Record<string, number> = {
    "fruits-vegetables": 3,
    dairy: 4,
    bakery: 2,
    "meat-seafood": 3,
    general: 5,
  };

  const engineResult = calculateBatchRisk({
    batchId: String(batch._id),
    productId: String(batch.productId),
    quantityAvailable: batch.quantityAvailable,
    receivedAt: batch.receivedAt,
    expiryDate: batch.expiryDate,
    bestBeforeDate: batch.bestBeforeDate,
    avgDailySales: velocity?.avgDailySales ?? null,
    salesSampleSize: velocity?.sampleSize,
    salesWindowDays: velocity?.windowDays,
    storageExcursions,
    config: {
      expiryWindowDays: categoryExpiryWindow[category] ?? 7,
      stockCoverTargetDays: categoryCoverTarget[category] ?? 5,
    },
  });

  return CalculateBatchRiskOutputSchema.parse({
    assessment: {
      ...engineResult,
      storeId: String(batch.storeId),
      runId: "", // filled by orchestrator
      factors: engineResult.factors,
      assessedAt: new Date().toISOString(),
      modelVersion: "1.0",
    },
  });
}

export const CalculateBatchRiskTool = {
  name: "calculate_batch_risk" as const,
  description: "Calculates deterministic risk for a batch using the pure risk engine. Read-only.",
  inputSchema: CalculateBatchRiskInputSchema,
  outputSchema: CalculateBatchRiskOutputSchema,
  handler: calculateBatchRiskForBatch,
};