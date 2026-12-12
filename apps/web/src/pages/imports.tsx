import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertCircle, Upload, FileText, CheckCircle, XCircle } from "lucide-react";
import { apiClient } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";

interface ImportResult {
  importId: string;
  totalRows: number;
  acceptedRows: number;
  rejectedRows: number;
  errors: Array<{ rowIndex: number; field: string; message: string; rawValue?: unknown }>;
}

export function ImportsPage() {
  const [loading, setLoading] = useState<string | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);
  const { toast } = useToast();

  const handleUpload = async (e: React.FormEvent<HTMLInputElement>, type: "inventory" | "sales" | "storage") => {
    e.preventDefault();
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    
    if (!file) {
      toast({ title: "No file selected", description: "Please select a CSV file to upload" });
      return;
    }

    const storeId = "default-store"; // In real app, get from auth context
    const formData = new FormData();
    formData.append("file", file);
    formData.append("storeId", storeId);

    setLoading(type);

    try {
      const endpoint = `/imports/${type === "inventory" ? "inventory" : type === "sales" ? "sales" : "storage-readings"}`;
      const res = await apiClient.post<ImportResult>(endpoint, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setResult(res.data);
      toast({
        title: "Import completed",
        description: `Processed ${res.data.acceptedRows} rows${res.data.rejectedRows > 0 ? `, ${res.data.rejectedRows} rejected` : ""}`,
      });
    } catch (error: any) {
      toast({
        title: "Import failed",
        description: error.response?.data?.message || "Failed to process CSV",
        variant: "destructive",
      });
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-heading">Data Imports</h1>
        <p className="text-muted-foreground">
          Upload CSV files to import inventory, sales, or storage data
        </p>
      </div>

      <div className="grid gap-6 max-w-3xl">
        <Card>
          <CardHeader>
            <CardTitle>Inventory CSV</CardTitle>
            <CardDescription>
              Import batch inventory data. Required columns: sku, product_name, unit, batch_code, received_at, quantity_received, quantity_available
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={(e) => handleUpload(e, "inventory")}>
              <div className="grid w-full items-center gap-4">
                <Label htmlFor="inventory-file" className="cursor-pointer">
                  <div className="flex items-center space-x-2 border-2 border-dashed rounded-lg p-6 hover:bg-muted/50">
                    <Upload className="h-6 w-6 text-muted-foreground" />
                    <div>
                      <span className="font-medium">Click to upload inventory CSV</span>
                      <p className="text-sm text-muted-foreground">Excel or CSV format</p>
                    </div>
                  </div>
                  <Input
                    id="inventory-file"
                    type="file"
                    accept=".csv,text/csv"
                    onChange={(e) => handleUpload(e, "inventory")}
                    className="hidden"
                    disabled={loading === "inventory"}
                  />
                </Label>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Sales CSV</CardTitle>
            <CardDescription>
              Import sales transaction data. Required columns: sku, sold_at, quantity
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={(e) => handleUpload(e, "sales")}>
              <div className="grid w-full items-center gap-4">
                <Label htmlFor="sales-file" className="cursor-pointer">
                  <div className="flex items-center space-x-2 border-2 border-dashed rounded-lg p-6 hover:bg-muted/50">
                    <FileText className="h-6 w-6 text-muted-foreground" />
                    <div>
                      <span className="font-medium">Click to upload sales CSV</span>
                      <p className="text-sm text-muted-foreground">CSV format with date column</p>
                    </div>
                  </div>
                  <Input
                    id="sales-file"
                    type="file"
                    accept=".csv,text/csv"
                    onChange={(e) => handleUpload(e, "sales")}
                    className="hidden"
                    disabled={loading === "sales"}
                  />
                </Label>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Storage Readings CSV</CardTitle>
            <CardDescription>
              Import temperature/humidity sensor data. Required columns: location_id, recorded_at
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={(e) => handleUpload(e, "storage")}>
              <div className="grid w-full items-center gap-4">
                <Label htmlFor="storage-file" className="cursor-pointer">
                  <div className="flex items-center space-x-2 border-2 border-dashed rounded-lg p-6 hover:bg-muted/50">
                    <AlertCircle className="h-6 w-6 text-muted-foreground" />
                    <div>
                      <span className="font-medium">Click to upload storage readings CSV</span>
                      <p className="text-sm text-muted-foreground">Temperature and humidity data</p>
                    </div>
                  </div>
                  <Input
                    id="storage-file"
                    type="file"
                    accept=".csv,text/csv"
                    onChange={(e) => handleUpload(e, "storage")}
                    className="hidden"
                    disabled={loading === "storage"}
                  />
                </Label>
              </div>
            </form>
          </CardContent>
        </Card>

        {result && (
          <Card>
            <CardHeader>
              <CardTitle>Import Results</CardTitle>
              <CardDescription>
                Import #{result.importId.slice(-8)} completed at {new Date().toISOString()}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="text-center">
                  <div className="text-2xl font-bold">{result.totalRows}</div>
                  <div className="text-sm text-muted-foreground">Total Rows</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">{result.acceptedRows}</div>
                  <div className="text-sm text-muted-foreground">Accepted</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-destructive">{result.rejectedRows}</div>
                  <div className="text-sm text-muted-foreground">Rejected</div>
                </div>
              </div>

              {result.errors.length > 0 && (
                <>
                  <h4 className="font-medium mb-2">Error Details</h4>
                  <div className="max-h-60 overflow-y-auto">
                    <div className="space-y-1">
                      {result.errors.slice(0, 10).map((error, i) => (
                        <div key={i} className="flex items-start space-x-2 p-2 bg-destructive/10 rounded text-sm">
                          <XCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                          <span>
                            Row {error.rowIndex}: {error.field} - {error.message}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}