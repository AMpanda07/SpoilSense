import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { AlertTriangle, CheckCircle, Package, Clock } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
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

        const riskRes = await apiClient.get<{ assessments: { level: string }[] }>("/risk-assessments");
        const summary: RiskSummary[] = [];
        for (const level of ["CRITICAL", "HIGH", "MEDIUM", "LOW", "INSUFFICIENT_DATA"]) {
          const count = riskRes.assessments.filter((a) => a.level === level).length;
          summary.push({ level: level.replace("_", " "), count });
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
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Daily Priority Overview</h1>
          <p className="text-sm text-muted-foreground">
            Perishable stock status, expiring batches, and pending manager approvals
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <Link to="/risk-board">
              <AlertTriangle className="mr-2 h-4 w-4" />
              Risk Board
            </Link>
          </Button>
          <Button asChild size="sm">
            <Link to="/approval">
              <CheckCircle className="mr-2 h-4 w-4" />
              Review Approvals
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <AlertTriangle className="h-4 w-4 text-red-600" />
              Critical Risk
            </CardDescription>
            <CardTitle className="text-2xl sm:text-3xl text-red-600">
              {overview?.criticalRisk || 0}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-amber-600" />
              Expiring ≤ 3 Days
            </CardDescription>
            <CardTitle className="text-2xl sm:text-3xl text-amber-600">
              {overview?.expiringSoon || 0}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription className="flex items-center gap-1.5">
              <Package className="h-4 w-4 text-muted-foreground" />
              Active Batches
            </CardDescription>
            <CardTitle className="text-2xl sm:text-3xl">
              {overview?.totalBatches || 0}
            </CardTitle>
          </CardHeader>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Tracked Products</CardDescription>
            <CardTitle className="text-2xl sm:text-3xl">
              {overview?.totalProducts || 0}
            </CardTitle>
          </CardHeader>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Batch Risk Distribution</CardTitle>
          <CardDescription>
            Operational attention priority across active inventory batches
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={riskSummary} margin={{ top: 8, right: 16, left: 0, bottom: 8 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="level" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar dataKey="count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
