import { z } from "zod";
import Sale from "../../../models/Sale";
import {
  GetSalesVelocityInputSchema,
  GetSalesVelocityOutputSchema,
  GetSalesVelocityInput,
  GetSalesVelocityOutput,
} from "@spoilsense/contracts";

/**
 * Typed tool: get_sales_velocity
 * Side effect: none
 *
 * Calculates units/day over a rolling window per product.
 * Explicitly reports zero-sales and sample-size so the caller can
 * distinguish "no data" from "data present but slow".
 */
export async function getSalesVelocity(input: GetSalesVelocityInput): Promise<GetSalesVelocityOutput> {
  const parsed = GetSalesVelocityInputSchema.parse(input);
  const { storeId, productIds, windowDays } = parsed;

  if (productIds.length === 0) return { velocities: [] };

  const windowStart = new Date(Date.now() - windowDays * 24 * 60 * 60 * 1000);

  const pipeline = [
    {
      $match: {
        storeId,
        productId: { $in: productIds },
        soldAt: { $gte: windowStart },
      },
    },
    {
      $group: {
        _id: "$productId",
        totalUnits: { $sum: "$quantity" },
        salesDays: { $addToSet: { $dateToString: { format: "%Y-%m-%d", date: "$soldAt" } } },
        firstSale: { $min: "$soldAt" },
        lastSale: { $max: "$soldAt" },
      },
    },
  ];

  const results = await Sale.aggregate(pipeline);
  const resultMap = new Map(results.map((r) => [String(r._id), r]));

  const velocities = productIds.map((pid) => {
    const r = resultMap.get(String(pid));
    if (!r) {
      return {
        productId: pid,
        avgDailySales: 0,
        sampleSize: 0,
        windowDays,
        hasZeroSales: true,
      };
    }
    const distinctDays = r.salesDays.length;
    const effectiveDays = Math.max(distinctDays, 1);
    const avg = r.totalUnits / windowDays; // per-calendar-day in the window
    return {
      productId: pid,
      avgDailySales: Math.round(avg * 100) / 100,
      sampleSize: distinctDays,
      windowDays,
      hasZeroSales: r.totalUnits === 0,
    };
  });

  return GetSalesVelocityOutputSchema.parse({ velocities });
}

export const GetSalesVelocityTool = {
  name: "get_sales_velocity" as const,
  description: "Calculates average daily sales per product over a window. Read-only.",
  inputSchema: GetSalesVelocityInputSchema,
  outputSchema: GetSalesVelocityOutputSchema,
  handler: getSalesVelocity,
};