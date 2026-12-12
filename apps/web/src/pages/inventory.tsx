import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Package, Calendar, AlertTriangle, CheckCircle, Clock } from "lucide-react";
import { apiClient } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { LoadingSpinner } from "@/components/loading-spinner";

interface Batch {
  _id: string;
  batchCode: string;
  productId: string;
  product?: { name: string; category: string; unit: string };
  quantityAvailable: number;
  quantityReceived: number;
  receivedAt: string;
  expiryDate?: string;
  bestBeforeDate?: string;
  status: string;
}

export function InventoryPage() {
  const [loading, setLoading] = useState(true);
  const [batches, setBatches] = useState<Batch[]>([]);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const storeId = "default-store"; // In real app, get from auth context
        const res = await apiClient.get<{ batches: Batch[] }>(`/batches?storeId=${storeId}&status=ACTIVE&limit=1000`);
        setBatches(res.data.batches || res.data);
      } catch (error) {
        console.error("Failed to fetch inventory:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const filteredBatches = batches.filter(b =>
    b.batchCode.toLowerCase().includes(search.toLowerCase()) ||
    b.product?.name.toLowerCase().includes(search.toLowerCase())
  );

  const getExpiryStatus = (batch: Batch) => {
    if (!batch.expiryDate) return { status: "no-expiry", label: "No Expiry" };
    const daysLeft = Math.ceil((new Date(batch.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
    if (daysLeft < 0) return { status: "expired", label: "EXPIRED" };
    if (daysLeft <= 3) return { status: "critical", label: `Expires in ${daysLeft}d` };
    if (daysLeft <= 7) return { status: "warning", label: `Expires in ${daysLeft}d` };
    return { status: "ok", label: formatDate(batch.expiryDate) };
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, { variant: "default" | "destructive" | "secondary" | "outline"; color: "green" | "red" | "yellow" | "blue" } | null> = {
      ACTIVE: { variant: "default", color: "green" },
      COMPLETED: { variant: "secondary", color: "blue" },
      EXPIRED: { variant: "destructive", color: "red" },
    };
    return statuses[status] || { variant: "outline", color: "blue" };
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-heading">Inventory</h1>
        <p className="text-muted-foreground">
          View and manage your active batches
        </p>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Input
            placeholder="Search by batch code or product..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="max-w-sm"
          />
        </div>
        <Button>
          <Calendar className="mr-2 h-4 w-4" />
          Import CSV
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Active Batches ({filteredBatches.length})</CardTitle>
          <CardDescription>
            Items currently in stock by batch
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Batch Code</TableHead>
                <TableHead>Product</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Quantity</TableHead>
                <TableHead>Received</TableHead>
                <TableHead>Expires</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredBatches.map((batch) => {
                const expiry = getExpiryStatus(batch);
                return (
                  <TableRow key={batch._id}>
                    <TableCell className="font-medium">{batch.batchCode}</TableCell>
                    <TableCell>{batch.product?.name || "Unknown"}</TableCell>
                    <TableCell>{batch.product?.category}</TableCell>
                    <TableCell>{batch.quantityAvailable} {batch.product?.unit}</TableCell>
                    <TableCell>{formatDate(batch.receivedAt)}</TableCell>
                    <TableCell>
                      <Badge variant={expiry.status === "expired" ? "destructive" :
                                  expiry.status === "critical" ? "destructive" : "outline"}>
                        {expiry.label}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{batch.status}</Badge>
                    </TableCell>
                  </TableRow>
                );
              })}
              {filteredBatches.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8">
                    No active batches found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}