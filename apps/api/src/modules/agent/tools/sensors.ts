import {
  GetStorageReadingsInputSchema,
  GetStorageReadingsOutputSchema,
  GetStorageReadingsInput,
  GetStorageReadingsOutput,
} from "@spoilsense/contracts";
import StorageReading from "../../../models/StorageReading";

/**
 * Typed tool: get_storage_readings
 * Side effect: none
 *
 * Reports readings plus coverage info (gaps, locations without data).
 * Simulates a transient timeout when MOCK_SENSOR_FAILURE=true (failure drill).
 */
export async function getStorageReadings(input: GetStorageReadingsInput): Promise<GetStorageReadingsOutput> {
  const parsed = GetStorageReadingsInputSchema.parse(input);

  // Simulated failure drill (used in the demo)
  if (process.env.MOCK_SENSOR_FAILURE === "true") {
    const err = new Error("Sensor tool timeout (simulated)");
    (err as any).code = "SENSOR_TIMEOUT";
    throw err;
  }

  const filter: Record<string, unknown> = { storeId: parsed.storeId };
  if (parsed.locationIds?.length) filter.locationId = { $in: parsed.locationIds };
  if (parsed.timeRange) {
    filter.recordedAt = { $gte: parsed.timeRange.from, $lte: parsed.timeRange.to };
  }

  const readings = await StorageReading.find(filter)
    .sort({ recordedAt: -1 })
    .limit(5000)
    .lean();

  const distinctLocations = new Set(readings.map((r) => String(r.locationId)));
  const totalLocations = parsed.locationIds?.length ?? distinctLocations.size;

  // Simple gap detection: if a location has readings, find the largest gap between consecutive readings
  let maxGapHours = 0;
  const byLocation = new Map<string, Date[]>();
  for (const r of readings) {
    const loc = String(r.locationId);
    if (!byLocation.has(loc)) byLocation.set(loc, []);
    byLocation.get(loc)!.push(r.recordedAt);
  }
  for (const [, dates] of byLocation) {
    const sorted = dates.sort((a, b) => a.getTime() - b.getTime());
    for (let i = 1; i < sorted.length; i++) {
      const gapHours = (sorted[i].getTime() - sorted[i - 1].getTime()) / (1000 * 60 * 60);
      maxGapHours = Math.max(maxGapHours, gapHours);
    }
  }

  const merged = readings.map((r) => ({
    ...r,
    _id: String(r._id),
    storeId: String(r.storeId),
    locationId: String(r.locationId),
    recordedAt: r.recordedAt.toISOString(),
    createdAt: r.createdAt?.toISOString(),
  }));

  return GetStorageReadingsOutputSchema.parse({
    readings: merged,
    coverage: {
      locationsWithData: distinctLocations.size,
      totalLocations,
      gapHours: Math.round(maxGapHours * 10) / 10,
    },
  });
}

export const GetStorageReadingsTool = {
  name: "get_storage_readings" as const,
  description: "Fetches storage temperature/humidity readings with coverage. Read-only.",
  inputSchema: GetStorageReadingsInputSchema,
  outputSchema: GetStorageReadingsOutputSchema,
  handler: getStorageReadings,
};