import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertCircle, Package, TrendingDown, Calendar, AlertTriangle } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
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
        setOverview(storeRes);

        const riskRes = await apiClient.get<{ assessments: { level: string; count: number }[] }>("/risk-assessments");
        const summary: RiskSummary[] = [];
        for (const level of ["CRITICAL", "HIGH", "MEDIUM", "LOW", "INSUFFICIENT_DATA"]) {
          const count = riskRes.assessments.filter((a: any) => a.level === level).length;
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
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Total Products Card */}
        <Card>
          <CardHeader>
            <CardTitle>Total Products</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-bold">{overview?.totalProducts || 0}</CardContent>
        </Card>

        {/* Total Batches Card */}
        <Card>
          <CardHeader>
            <CardTitle>Total Batches</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-bold">{overview?.totalBatches || 0}</CardContent>
        </Card>

        {/* Expiring Soon Card */}
        <Card>
          <CardHeader>
            <CardTitle>Expiring Soon</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-bold text-red-600">{overview?.expiringSoon || 0}</CardContent>
        </Card>

        {/* Critical Risk Card */}
        <Card>
          <CardHeader>
            <CardTitle>Critical Risk</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-bold text-red-600">{overview?.criticalRisk || 0}</CardContent>
        </Card>

        {/* Low Stock Card */}
        <Card>
          <CardHeader>
            <CardTitle>Low Stock</CardTitle>
          </CardHeader>
          <CardContent className="text-3xl font-bold">{overview?.lowStock || 0}</CardContent>
        </Card>

        {/* Risk Summary Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Risk Distribution</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height="300">
              <LineChart data={riskSummary}>
                <XAxis dataKey="level" />
                <YAxis />
                <CartesianGrid strokeDasharray="3 3" />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="count" stroke="#8884d8" activeDot={{ r: 8 }} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}