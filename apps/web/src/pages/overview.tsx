import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, Package, TrendingDown, Calendar, AlertTriangle } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { apiClient } from "@/lib/api";
import { LoadingSpinner } from "@/components/loading-spinner";

interface StoreOverview {
  totalProducts: number;
  totalBatches: number;
  expiringSoon: number;
  criticalRisk: number;
  lowStock: number;
}

interface RiskSummary {
  level: string;
  count: number;
}

export function OverviewPage() {
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<StoreOverview | null>(null);
  const [riskSummary, setRiskSummary] = useState<RiskSummary[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const storeRes = await apiClient.get<StoreOverview>("/stores");
        setOverview(storeRes.data.store ? { ...storeRes.data.store, ...storeRes.data } : storeRes.data);
        
        const riskRes = await apiClient.get<{ assessments: { level: string; count: number }[] }>("/risk-assessments");
        const summary: RiskSummary[] = [];
        for (const level of ["CRITICAL", "HIGH", "MEDIUM", "LOW", "INSUFFICIENT_DATA"]) {
          const count = riskRes.data.assessments.filter(a => a.level === level).length;
          summary.push({ level, count });
        }
        setRiskSummary(summary);
      } catch (error) {
        console.error("Failed to fetch overview data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-heading">Dashboard</h1>
        <p className="text-muted-foreground">
          Overview of your inventory health and risk status
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Products</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <CardTitle className="text-2xl">{overview?.totalProducts ?? 0}</CardTitle>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expiring Soon</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <CardTitle className={`text-2xl ${overview?.expiringSoon > 0 ? 'text-destructive' : ''}`}>
              {overview?.expiringSoon ?? 0}
            </CardTitle>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Risk</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <CardTitle className={`text-2xl ${riskSummary[0]?.count > 0 ? 'text-destructive' : ''}`}>
              {riskSummary[0]?.count ?? 0}
            </CardTitle>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Low Stock</CardTitle>
            <TrendingDown className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <CardTitle className="text-2xl">{overview?.lowStock ?? 0}</CardTitle>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="lg:col-span-4">
          <CardHeader>
            <CardTitle>Risk Distribution</CardTitle>
            <CardDescription>Current status of assessed batches</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {riskSummary.map((item) => (
                <div key={item.level} className="flex items-center">
                  <div className="flex-1">
                    <span className="text-sm font-medium">{item.level}</span>
                  </div>
                  <Badge
                    variant={item.level === "CRITICAL" ? "destructive" :
                            item.level === "HIGH" ? "default" :
                            item.level === "MEDIUM" ? "secondary" : "outline"}
                  >
                    {item.count}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>Common operations</CardDescription>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button variant="outline" className="w-full justify-start">
              <AlertCircle className="mr-2 h-4 w-4" />
              Run New Risk Assessment
            </Button>
            <Button variant="outline" className="w-full justify-start">
              <Package className="mr-2 h-4 w-4" />
              View Inventory
            </Button>
            <Button variant="outline" className="w-full justify-start">
              <Calendar className="mr-2 h-4 w-4" />
              Import Data
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}