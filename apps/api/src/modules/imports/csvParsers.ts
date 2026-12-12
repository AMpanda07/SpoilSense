import { parse } from "csv-parse/sync";
import mongoose from "mongoose";
import Batch from "../../models/Batch";
import Product from "../../models/Product";
import Sale from "../../models/Sale";
import StorageReading from "../../models/StorageReading";

export interface ParsedCsvResult {
  totalRows: number;
  acceptedRows: number;
  rejectedRows: number;
  errors: Array<{ rowIndex: number; field: string; message: string; rawValue?: unknown }>;
}

function parseCsv(text: string): Record<string, string>[] {
  const records = parse(text, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
    bom: true,
  }) as Record<string, string>[];
  return records;
}

function toObjectId(value: string, field: string, errors: Array<{ rowIndex: number; field: string; message: string; rawValue?: unknown }>, rowIndex: number): mongoose.Types.ObjectId | null {
  if (!/^[0-9a-f]{24}$/i.test(value)) {
    errors.push({ rowIndex, field, message: `Invalid ObjectId: ${value}`, rawValue: value });
    return null;
  }
  return new mongoose.Types.ObjectId(value);
}

function toDate(value: string, field: string, errors: Array<{ rowIndex: number; field: string; message: string; rawValue?: unknown }>, rowIndex: number): Date | null {
  const d = new Date(value);
  if (isNaN(d.getTime())) {
    errors.push({ rowIndex, field, message: `Invalid date: ${value}`, rawValue: value });
    return null;
  }
  return d;
}

function toNumber(value: string, field: string, errors: Array<{ rowIndex: number; field: string; message: string; rawValue?: unknown }>, rowIndex: number): number | null {
  const n = Number(value);
  if (isNaN(n)) {
    errors.push({ rowIndex, field, message: `Invalid number: ${value}`, rawValue: value });
    return null;
  }
  return n;
}

/**
 * Parse and persist an inventory/batch CSV.
 * Expected columns: sku, product_name, category, unit, batch_code, received_at,
 *                   expiry_date (optional), best_before_date (optional),
 *                   quantity_received, quantity_available
 */
export async function parseInventoryCsv(csvText: string, storeId: string): Promise<ParsedCsvResult> {
  const rows = parseCsv(csvText);
  const errors: ParsedCsvResult["errors"] = [];
  let accepted = 0;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const get = (key: string) => row[key] ?? row[key.toLowerCase()] ?? row[key.replace(/_/g, "")] ?? "";

    const sku = get("sku") || get("SKU");
    const productName = get("product_name") || get("name") || get("product");
    const category = get("category") || "general";
    const unit = get("unit") || "unit";
    const batchCode = get("batch_code") || get("batch");
    const receivedAtRaw = get("received_at") || get("received");
    const expiryDateRaw = get("expiry_date") || get("expiry");
    const bestBeforeRaw = get("best_before_date") || get("best_before");
    const qtyReceivedRaw = get("quantity_received") || get("qty_received");
    const qtyAvailableRaw = get("quantity_available") || get("qty_available");

    let rowValid = true;

    if (!sku) { errors.push({ rowIndex: i + 1, field: "sku", message: "Missing sku" }); rowValid = false; }
    if (!productName) { errors.push({ rowIndex: i + 1, field: "product_name", message: "Missing product_name" }); rowValid = false; }
    if (!batchCode) { errors.push({ rowIndex: i + 1, field: "batch_code", message: "Missing batch_code" }); rowValid = false; }

    const receivedAt = receivedAtRaw ? toDate(receivedAtRaw, "received_at", errors, i + 1) : null;
    if (!receivedAt) { rowValid = false; if (!receivedAtRaw) errors.push({ rowIndex: i + 1, field: "received_at", message: "Missing received_at" }); }

    const quantityReceived = qtyReceivedRaw ? toNumber(qtyReceivedRaw, "quantity_received", errors, i + 1) : null;
    if (quantityReceived === null || quantityReceived < 0) { rowValid = false; if (quantityReceived === null) errors.push({ rowIndex: i + 1, field: "quantity_received", message: "Missing or invalid quantity_received" }); }

    const quantityAvailable = qtyAvailableRaw ? toNumber(qtyAvailableRaw, "quantity_available", errors, i + 1) : null;
    if (quantityAvailable === null || quantityAvailable < 0) { rowValid = false; if (quantityAvailable === null) errors.push({ rowIndex: i + 1, field: "quantity_available", message: "Missing or invalid quantity_available" }); }

    const expiryDate = expiryDateRaw ? toDate(expiryDateRaw, "expiry_date", errors, i + 1) : undefined;
    const bestBeforeDate = bestBeforeRaw ? toDate(bestBeforeRaw, "best_before_date", errors, i + 1) : undefined;

    if (!rowValid) continue;

    // Upsert product
    const product = await Product.findOneAndUpdate(
      { storeId, sku },
      { storeId, sku, name: productName, category, unit },
      { upsert: true, new: true }
    );

    // Upsert batch
    await Batch.findOneAndUpdate(
      { storeId, batchCode },
      {
        storeId,
        productId: product._id,
        batchCode,
        receivedAt,
        expiryDate,
        bestBeforeDate,
        quantityReceived: quantityReceived!,
        quantityAvailable: quantityAvailable!,
        unit,
        status: "ACTIVE",
      },
      { upsert: true, new: true }
    );

    accepted++;
  }

  return { totalRows: rows.length, acceptedRows: accepted, rejectedRows: rows.length - accepted, errors };
}

/**
 * Parse and persist a sales CSV.
 * Expected columns: sku, sold_at, quantity (optional: batch_code, net_revenue)
 */
export async function parseSalesCsv(csvText: string, storeId: string): Promise<ParsedCsvResult> {
  const rows = parseCsv(csvText);
  const errors: ParsedCsvResult["errors"] = [];
  let accepted = 0;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const get = (key: string) => row[key] ?? row[key.toLowerCase()] ?? row[key.replace(/_/g, "")] ?? "";

    const sku = get("sku") || get("SKU");
    const soldAtRaw = get("sold_at") || get("sold") || get("date");
    const qtyRaw = get("quantity") || get("qty");
    const batchCode = get("batch_code") || get("batch");
    const netRevenueRaw = get("net_revenue") || get("revenue");

    let rowValid = true;
    if (!sku) { errors.push({ rowIndex: i + 1, field: "sku", message: "Missing sku" }); rowValid = false; }

    const soldAt = soldAtRaw ? toDate(soldAtRaw, "sold_at", errors, i + 1) : null;
    if (!soldAt) { rowValid = false; if (!soldAtRaw) errors.push({ rowIndex: i + 1, field: "sold_at", message: "Missing sold_at" }); }

    const quantity = qtyRaw ? toNumber(qtyRaw, "quantity", errors, i + 1) : null;
    if (quantity === null || quantity <= 0) { rowValid = false; if (quantity === null) errors.push({ rowIndex: i + 1, field: "quantity", message: "Missing or invalid quantity (must be > 0)" }); }

    if (!rowValid) continue;

    const product = await Product.findOne({ storeId, sku }).lean();
    if (!product) {
      errors.push({ rowIndex: i + 1, field: "sku", message: `Product not found for sku: ${sku}`, rawValue: sku });
      continue;
    }

    let batchId: mongoose.Types.ObjectId | undefined;
    if (batchCode) {
      const batch = await Batch.findOne({ storeId, batchCode }).lean();
      if (batch) batchId = batch._id as mongoose.Types.ObjectId;
    }

    const netRevenue = netRevenueRaw ? toNumber(netRevenueRaw, "net_revenue", errors, i + 1) : undefined;

    await Sale.create({
      storeId,
      productId: product._id,
      batchId,
      soldAt: soldAt!,
      quantity: quantity!,
      unit: product.unit,
      netRevenue,
    });

    accepted++;
  }

  return { totalRows: rows.length, acceptedRows: accepted, rejectedRows: rows.length - accepted, errors };
}

/**
 * Parse and persist a storage readings CSV.
 * Expected columns: location_id, recorded_at, temperature_c (optional), humidity_pct (optional)
 */
export async function parseStorageReadingsCsv(csvText: string, storeId: string): Promise<ParsedCsvResult> {
  const rows = parseCsv(csvText);
  const errors: ParsedCsvResult["errors"] = [];
  let accepted = 0;

  for (let i = 0; i < rows.length; i++) {
    const row = rows[i];
    const get = (key: string) => row[key] ?? row[key.toLowerCase()] ?? row[key.replace(/_/g, "")] ?? "";

    const locationIdRaw = get("location_id") || get("location");
    const recordedAtRaw = get("recorded_at") || get("timestamp") || get("time");
    const tempRaw = get("temperature_c") || get("temperature") || get("temp");
    const humRaw = get("humidity_pct") || get("humidity");

    let rowValid = true;
    const locationId = locationIdRaw ? toObjectId(locationIdRaw, "location_id", errors, i + 1) : null;
    if (!locationId) { rowValid = false; if (!locationIdRaw) errors.push({ rowIndex: i + 1, field: "location_id", message: "Missing location_id" }); }

    const recordedAt = recordedAtRaw ? toDate(recordedAtRaw, "recorded_at", errors, i + 1) : null;
    if (!recordedAt) { rowValid = false; if (!recordedAtRaw) errors.push({ rowIndex: i + 1, field: "recorded_at", message: "Missing recorded_at" }); }

    if (!rowValid) continue;

    const temperatureC = tempRaw ? toNumber(tempRaw, "temperature_c", errors, i + 1) : undefined;
    const humidityPct = humRaw ? toNumber(humRaw, "humidity_pct", errors, i + 1) : undefined;

    await StorageReading.create({
      storeId,
      locationId: locationId!,
      recordedAt: recordedAt!,
      temperatureC,
      humidityPct,
      source: "IMPORT",
      qualityStatus: "GOOD",
    });

    accepted++;
  }

  return { totalRows: rows.length, acceptedRows: accepted, rejectedRows: rows.length - accepted, errors };
}