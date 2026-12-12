import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FileText, Download, BarChart3, Calendar, CheckCircle, AlertTriangle } from "lucide-react";
import { apiClient } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { LoadingSpinner } from "@/components/loading-spinner";

interface Report {
  _id: string;
  runId: string;
  generatedAt: string;
  summary: {
    batchesAssessed: number;
    proposalsGenerated: number;
    proposalsApproved: number;
    proposalsRejected: number;
    recommendations: Array<{
      batchId: string;
      actionType: string;
      rationale: string;
    }>;
  };
  metrics: {
    avgRiskScore: number;
    criticalCount: number;
    expirationRisk: { category: string; count: number }[];
    wasteAvoided: number;
  };
}

const ACTION_TYPE_LABELS: Record<string, string> = {
  DISPOSE: "Dispose Inventory",
  REDUCE_PRICE: "Discount Price",
  RELOCATE: "Relocate Stock",
  HOLD: "Hold for Later",
  REORDER: "Place Order",
};

export function ReportsPage() {
  const [loading, setLoading] = useState(true);
  const [reports, setReports] = useState<Report[]>([]);
  const [selectedStoreId] = useState("default-store");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        // Fetch agent runs to get report data
        const runsRes = await apiClient.get<{ runs: { _id: string }[] }>("/agent-runs?storeId=default-store&limit=10");
        const reportRequests = runsRes.runs || [];
        
        const reportsData: Report[] = [];
        for (const run of reportRequests.slice(0, 5)) {
          try {
            const r = await apiClient.get<{ report?: Report } | Report>(`/reports/${run._id}`);
            reportsData.push("report" in r && r.report ? r.report : (r as Report));
          } catch (e) {
            // Report may not exist yet
          }
        }
        setReports(reportsData.sort((a, b) => new Date(b.generatedAt).getTime() - new Date(a.generatedAt).getTime()));
      } catch (error) {
        console.error("Failed to fetch reports:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [selectedStoreId]);

  const handleDownload = (runId: string) => {
    // In a real app, this would download a PDF or CSV
    console.log("Download report for run:", runId);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-heading">Reports</h1>
        <p className="text-muted-foreground">
          View and download risk assessment reports
        </p>
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Summary Metrics</CardTitle>
            <CardDescription>
              Aggregate performance across all runs
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold">{reports.length}</div>
                <div className="text-sm text-muted-foreground">Total Reports</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {reports.reduce((sum, r) => sum + r.metrics.wasteAvoided, 0)}kg
                </div>
                <div className="text-sm text-muted-foreground">Waste Avoided</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">
                  {reports.reduce((sum, r) => sum + (r.metrics.criticalCount || 0), 0)}
                </div>
                <div className="text-sm text-muted-foreground">Critical Cases</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold">
                  {reports.reduce((sum, r) => r.summary.proposalsApproved, 0) +
                   reports.reduce((sum, r) => r.summary.proposalsRejected, 0)}
                </div>
                <div className="text-sm text-muted-foreground">Resolutions</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent Reports</CardTitle>
            <CardDescription>
              Generated from agent runs
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {reports.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No reports available yet. Run an agent assessment to generate reports.</p>
                </div>
              ) : (
                reports.slice(0, 10).map((report) => (
                  <div key={report._id} className="border rounded-lg p-4">
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-2 mb-3">
                      <div>
                        <h3 className="font-medium">
                          Report for Run #{report.runId.slice(0, 8)}...
                        </h3>
                        <p className="text-sm text-muted-foreground">
                          Generated {formatDate(report.generatedAt)}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline" onClick={() => handleDownload(report.runId)}>
                          <Download className="mr-2 h-4 w-4" />
                          Download
                        </Button>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm mb-3">
                      <div>
                        <span className="text-muted-foreground">Batches Assessed</span>
                        <div className="font-medium">{report.summary.batchesAssessed}</div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Proposals</span>
                        <div className="font-medium">
                          {report.summary.proposalsApproved} approved, {report.summary.proposalsRejected} rejected
                        </div>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Avg Risk Score</span>
                        <div className="font-medium">{report.metrics.avgRiskScore?.toFixed(1)}</div>
                      </div>
                    </div>

                    {report.summary.recommendations.length > 0 && (
                      <div>
                        <div className="text-xs font-medium mb-2">Top Recommendations</div>
                        <div className="space-y-1">
                          {report.summary.recommendations.slice(0, 3).map((rec, i) => (
                            <div key={i} className="flex items-start gap-2 text-xs">
                              <AlertTriangle className="h-3 w-3 mt-0.5 text-yellow-500" />
                              <span>{ACTION_TYPE_LABELS[rec.actionType] || rec.actionType}: {rec.rationale}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}