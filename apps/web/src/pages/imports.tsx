import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, CheckCircle, XCircle, Calendar, Folder, Music } from "lucide-react";
import { apiClient } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { LoadingSpinner } from "@/components/loading-spinner";
import { useNavigate } from "react-router-dom";

interface ImportResult {
  success: boolean;
  imported: number;
  failed: number;
  errors: string[];
  message: string;
}

interface SalesImport {
  productId: string;
  date: string;
  quantity: number;
  revenue: number;
}

interface StorageImport {
  locationId: string;
  temperatureC: number;
  humidityPct: number;
  recordedAt: string;
  qualityStatus: "GOOD" | "EXCURSION";
}

export function ImportsPage() {
  const [loading, setLoading] = useState(true);
  const [importResult, setImportResult] = useState<ImportResult | null>(null);
  const [importType, setImportType] = useState<"sales" | "storage">("sales");
  const [fileData, setFileData] = useState<string>(""); // Base64 encoded
  const [fileName, setFileName] = useState<string>("");
  const [formData, setFormData] = useState<{
    storeId: string;
    productIds?: string[];
    locationIds?: string[];
  }>({ storeId: "default-store" });
  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await apiClient.get<{ runs: any[] }>(`/runs?storeId=default-store`);
        console.log("Fetched runs:", res.runs);
      } catch (error) {
        console.error("Failed to fetch runs:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setFileData(result);
      setFileName(file.name);
    };
    reader.readAsDataURL(file);
  };

  const handleImport = async () => {
    try {
      if (importType === "sales") {
        const salesData: SalesImport[] = JSON.parse(fileData);
        const res = await apiClient.post<ImportResult>("/imports/sales", {
          storeId: formData.storeId,
          productIds: formData.productIds,
          salesData,
        });
        setImportResult(res);
        if (res.success) {
          navigate("/");
        }
      } else {
        const storageData: StorageImport[] = JSON.parse(fileData);
        const res = await apiClient.post<ImportResult>("/imports/storage", {
          storeId: formData.storeId,
          locationIds: formData.locationIds,
          storageData,
        });
        setImportResult(res);
        if (res.success) {
          navigate("/");
        }
      }
    } catch (error) {
      console.error("Import failed:", error);
      setImportResult({ success: false, imported: 0, failed: 0, errors: [], message: "Import failed" });
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 space-y-6">
      <div className="max-w-2xl">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          {importType === "sales" ? "Sales Import" : "Storage Import"}
        </h1>
        <p className="text-sm text-muted-foreground mb-4">
          Upload a CSV or JSON file to import data
        </p>

        {/* Import Type Toggles */}
        <div className="grid grid-cols-2 gap-2 mb-6">
          <button
            type="button"
            onClick={() => setImportType("sales")}
            className={`rounded-md border px-3 py-2 text-sm font-medium transition-colors ${
              importType === "sales"
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-card hover:bg-muted"
            }`}
          >
            Sales Data
          </button>
          <button
            type="button"
            onClick={() => setImportType("storage")}
            className={`rounded-md border px-3 py-2 text-sm font-medium transition-colors ${
              importType === "storage"
                ? "bg-primary text-primary-foreground border-primary"
                : "bg-card hover:bg-muted"
            }`}
          >
            Storage Readings
          </button>
        </div>

        {/* File Upload Section */}
        <div className="border rounded p-4 mb-6 bg-background">
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-muted-foreground">
              {importType === "sales" ? "Select sales CSV/JSON file" : "Select storage CSV/JSON file"}
            </span>
            <Input
              type="file"
              accept=".csv,.json"
              onChange={handleFileChange}
              className="hidden"
            />
            <Button
              variant="outline"
              size="sm"
              onClick={() => (document.querySelector('input[type="file"]') as HTMLInputElement | null)?.click()}
            >
              Browse
            </Button>
          </div>
          
          {fileName && (
            <div className="mt-2 text-xs text-muted-foreground">
              {fileName}
            </div>
          )}

          {/* Manual Entry Section */}
          <div className="mt-4 pt-4 border-t">
            <h3 className="text-sm font-medium mb-3">Manual Entry</h3>

            {/* Store Selector */}
            <div className="mb-3">
              <label className="block text-sm font-medium mb-1">Store</label>
              <select
                onChange={(e) => setFormData({ ...formData, storeId: e.target.value })}
                value={formData.storeId}
                className="w-full rounded border p-2"
              >
                <option value="default-store">Default Store</option>
                {/* Stores would come from API in production */}
              </select>
            </div>

            {/* Product IDs (for sales) */}
            {importType === "sales" && (
              <div className="mb-3">
                <label className="block text-sm font-medium mb-1">Product IDs (comma-separated)</label>
                <input
                  type="text"
                  onChange={(e) => setFormData({ ...formData, productIds: e.target.value.split(",").map(s => s.trim()).filter(s => s) })}
                  value={formData.productIds?.join(",") || ""}
                  placeholder="e.g., TOM-001,MLK-001"
                  className="w-full rounded border p-2"
                />
              </div>
            )}

            {/* Location IDs (for storage) */}
            {importType === "storage" && (
              <div className="mb-3">
                <label className="block text-sm font-medium mb-1">Location IDs (comma-separated)</label>
                <input
                  type="text"
                  onChange={(e) => setFormData({ ...formData, locationIds: e.target.value.split(",").map(s => s.trim()).filter(s => s) })}
                  value={formData.locationIds?.join(",") || ""}
                  placeholder="e.g., loc-001,loc-002"
                  className="w-full rounded border p-2"
                />
              </div>
            )}

            <Button
              onClick={handleImport}
              className="mt-4 w-full"
              disabled={!fileName}
            >
              {importType === "sales" ? "Import Sales Data" : "Import Storage Readings"}
            </Button>
          </div>
        </div>

        {/* Import Result */}
        {importResult && (
          <Card>
            <CardHeader>
              <CardTitle>{importResult.message}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Imported</span>
                  <div className="font-medium">{importResult.imported}</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Failed</span>
                  <div className="font-medium">{importResult.failed}</div>
                </div>
              </div>
              {importResult.errors.length > 0 && (
                <div className="mt-3 p-3 bg-red-100 rounded text-red-800 text-xs">
                  <strong>Errors:</strong>{" "}{importResult.errors.join(". ")}
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}