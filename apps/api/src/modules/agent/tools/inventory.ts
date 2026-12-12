import { z } from "zod";
import Batch from "../../../models/Batch";
import Product from "../../../models/Product";
import {
  GetInventoryBatchesInputSchema,
  GetInventoryBatchesOutputSchema,
  GetInventoryBatchesInput,
  GetInventoryBatchesOutput,
} from "@spoilsense/contracts";
import { AppError } from "../../../middleware";

/**
 * Typed tool: get_inventory_batches
 * Side effect: none
 */
export async function getInventoryBatches(input: GetInventoryBatchesInput): Promise<GetInventoryBatchesOutput> {
  const parsed = GetInventoryBatchesInputSchema.parse(input);

  const filter: Record<string, unknown> = { storeId: parsed.storeId };
  if (parsed.filters?.productIds?.length) {
    filter.productId = { $in: parsed.filters.productIds };
  }
  if (parsed.filters?.statuses?.length) {
    filter.status = { $in: parsed.filters.statuses };
  }
  if (parsed.filters?.expiryBefore) {
    filter.expiryDate = { $lte: parsed.filters.expiryBefore };
  }

  const batches = await Batch.find(filter)
    .sort({ expiryDate: 1, createdAt: -1 })
    .limit(1000)
    .lean();

  const productIds = [...new Set(batches.map((b) => String(b.productId)))];
  const products = await Product.find({ _id: { $in: productIds } }).lean();
  const productMap = new Map(products.map((p) => [String(p._id), p]));

  const merged = batches.map((b) => ({
    ...b,
    _id: String(b._id),
    storeId: String(b.storeId),
    productId: String(b.productId),
    receivedAt: b.receivedAt?.toISOString() ?? new Date().toISOString(),
    expiryDate: b.expiryDate?.toISOString(),
    bestBeforeDate: b.bestBeforeDate?.toISOString(),
    product: productMap.has(String(b.productId))
      ? {
          ...productMap.get(String(b.productId))!,
          _id: String(productMap.get(String(b.productId))!._id),
          storeId: String(productMap.get(String(b.productId))!.storeId),
        }
      : undefined,
  }));

  return GetInventoryBatchesOutputSchema.parse({ batches: merged });
}

export const GetInventoryBatchesTool = {
  name: "get_inventory_batches" as const,
  description: "Fetches active batches (with product metadata) for a store. Read-only.",
  inputSchema: GetInventoryBatchesInputSchema,
  outputSchema: GetInventoryBatchesOutputSchema,
  handler: getInventoryBatches,
};