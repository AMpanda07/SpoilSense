import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { XCircle, Calendar, Clock, CheckCircle, RefreshCw } from "lucide-react";
import { apiClient } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { LoadingSpinner } from "@/components/loading-spinner";

interface AgentRun {
  _id: string;
  storeId: string;
  status: string;
  trigger: string;
  createdBy?: string;
  startedAt?: string;
  completedAt?: string;
  errorSummary?: string;
  summary?: string;
  currentStepKey?: string;
  createdAt: string;
}

interface RunSummary {
  _id: string;
  runId: string;
  storeId: string;
  status: string;
  triggeredAt: string;
  startedAt?: string;
  completedAt?: string;
  currentStepKey?: string;
  errorSummary?: string;
  summary?: string;
}

export function HistoryPage() {
  const [loading, setLoading] = useState(true);
  const [runs, setRuns] = useState<AgentRun[]>([]);
  const [loadOptions, setLoadOptions] = useState<{
    reason: string;
  } | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const res = await apiClient.get<{ runs: AgentRun[] }>(`/runs?storeId=default-store`);
        setRuns(res.runs);
      } catch (error) {
        console.error("Failed to fetch runs:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleDelete = async (runId: string) => {
    try {
      await apiClient.delete(`/runs/${runId}`);
      setRuns(prev => prev.filter(r => r._id !== runId));
    } catch (error) {
      console.error("Failed to delete run:", error);
    }
  };

  if (loading) return <LoadingSpinner />;
  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-heading">Run History</h1>
        <p className="text-muted-foreground">
          Review completed and in-progress agent runs
        </p>
      </div>

      {runs.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <XCircle className="h-12 w-12 mx-auto text-red-600 opacity-50 mb-4" />
            <h3 className="text-lg font-medium mb-2">No Runs Found</h3>
            <p className="text-muted-foreground">
              No agent runs have been recorded yet.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {runs.map((run) => (
            <Card key={run._id} className="space-y-3">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>Run {run._id}</CardTitle>
                    <CardDescription>
                      Status: {run.status}
                    </CardDescription>
                  </div>
                  <Badge variant="outline">{run.status.replace("_", " ")}</Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Trigger</span>
                    <div>{run.trigger || "Manual"}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Started</span>
                    <div>{run.startedAt ? formatDate(run.startedAt) : "Not started"}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Completed</span>
                    <div>{run.completedAt ? formatDate(run.completedAt) : "In progress"}</div>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Summary</span>
                    <div>{run.summary || "No summary"}</div>
                  </div>
                </div>
                {run.errorSummary && (
                  <div className="mt-2 p-2 bg-red-100 rounded text-red-800 text-sm">
                    <strong>Error:</strong> {run.errorSummary}
                  </div>
                )}
              </CardContent>
              <CardFooter>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={() => handleDelete(run._id)}
                >
                  <XCircle className="mr-2 h-4 w-4" />
                  Delete
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}