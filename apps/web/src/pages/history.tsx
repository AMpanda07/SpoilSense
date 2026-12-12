import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CheckCircle, XCircle, Clock, RefreshCw } from "lucide-react";
import { apiClient } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { LoadingSpinner } from "@/components/loading-spinner";

interface AgentRun {
  _id: string;
  storeId: string;
  status: string;
  trigger: string;
  summary?: string;
  errorSummary?: string;
  startedAt?: string;
  completedAt?: string;
  currentStepKey?: string;
}

const STATUS_CONFIG: Record<string, { color: "default" | "destructive" | "secondary" | "outline"; icon: React.ElementType }> = {
  QUEUED: { color: "outline", icon: Clock },
  RUNNING: { color: "default", icon: RefreshCw },
  WAITING_APPROVAL: { color: "outline", icon: CheckCircle },
  COMPLETED: { color: "default", icon: CheckCircle },
  FAILED: { color: "destructive", icon: XCircle },
  CANCELLED: { color: "secondary", icon: XCircle },
};

export function HistoryPage() {
  const [loading, setLoading] = useState(true);
  const [runs, setRuns] = useState<AgentRun[]>([]);
  const [selectedStoreId] = useState("default-store");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await apiClient.get<{ runs: AgentRun[] }>(`/agent-runs?storeId=${selectedStoreId}&limit=50`);
        setRuns(res.data.runs || []);
      } catch (error) {
        console.error("Failed to fetch runs:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [selectedStoreId]);

  const handleRetry = async (runId: string) => {
    try {
      await apiClient.post(`/agent-runs/${runId}/retry`);
      // Refresh runs
      const res = await apiClient.get<{ runs: AgentRun[] }>(`/agent-runs?storeId=${selectedStoreId}&limit=50`);
      setRuns(res.data.runs || []);
    } catch (error) {
      console.error("Failed to retry run:", error);
    }
  };

  const handleResume = async (runId: string) => {
    try {
      await apiClient.post(`/agent-runs/${runId}/resume`);
      // Refresh runs
      const res = await apiClient.get<{ runs: AgentRun[] }>(`/agent-runs?storeId=${selectedStoreId}&limit=50`);
      setRuns(res.data.runs || []);
    } catch (error) {
      console.error("Failed to resume run:", error);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-heading">Run History</h1>
        <p className="text-muted-foreground">
          View and manage past agent runs
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Agent Runs</CardTitle>
          <CardDescription>
            Historical record of all risk assessment and action recommendation runs
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Run ID</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Trigger</TableHead>
                <TableHead>Started</TableHead>
                <TableHead>Completed</TableHead>
                <TableHead>Duration</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {runs.map((run) => {
                const config = STATUS_CONFIG[run.status] || STATUS_CONFIG["PENDING_APPROVAL"];
                const Icon = config.icon;
                const duration = run.startedAt && run.completedAt
                  ? Math.floor((new Date(run.completedAt).getTime() - new Date(run.startedAt).getTime()) / 1000)
                  : null;

                return (
                  <TableRow key={run._id}>
                    <TableCell>
                      <code className="text-sm">{run._id.slice(0, 8)}...</code>
                    </TableCell>
                    <TableCell>
                      <Badge variant={config.color}>
                        <Icon className="mr-2 h-4 w-4" />
                        {run.status.replace("_", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell>{run.trigger}</TableCell>
                    <TableCell>
                      {run.startedAt ? formatDate(run.startedAt) : "-"}
                    </TableCell>
                    <TableCell>
                      {run.completedAt ? formatDate(run.completedAt) : "-"}
                    </TableCell>
                    <TableCell>
                      {duration !== null ? `${duration}s` : "—"}
                    </TableCell>
                    <TableCell>
                      <div className="flex gap-2">
                        <Button asChild size="sm">
                          <a href={`/history/${run._id}`}>View Details</a>
                        </Button>
                        {run.status === "FAILED" && (
                          <Button size="sm" variant="outline" onClick={() => handleRetry(run._id)}>
                            Retry
                          </Button>
                        )}
                        {run.status === "WAITING_APPROVAL" && (
                          <Button size="sm" variant="outline" onClick={() => handleResume(run._id)}>
                            Resume
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
              {runs.length === 0 && (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-8">
                    No runs found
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