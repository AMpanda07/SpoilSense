import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AlertTriangle, Shield, Brain, Activity, CheckCircle } from "lucide-react";
import { apiClient } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { LoadingSpinner } from "@/components/loading-spinner";

interface RiskAssessment {
  _id: string;
  batchId: string;
  productId: string;
  score: number | null;
  level: string;
  confidence: string;
  limitations: string[];
  assessedAt: string;
  product?: { name: string; category: string; sku: string };
}

const RISK_LEVELS = [
  { level: "CRITICAL", score: 85, color: "destructive" as const },
  { level: "HIGH", score: 65, color: "default" as const },
  { level: "MEDIUM", score: 40, color: "secondary" as const },
  { level: "LOW", score: 0, color: "outline" as const },
  { level: "INSUFFICIENT_DATA", score: 0, color: "outline" as const },
];

export function RiskBoardPage() {
  const [loading, setLoading] = useState(true);
  const [assessments, setAssessments] = useState<RiskAssessment[]>([]);
  const [selectedLevel, setSelectedLevel] = useState<string>("all");
  const [selectedStoreId] = useState("default-store");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await apiClient.get<{ assessments: RiskAssessment[] }>(`/risk-assessments?storeId=${selectedStoreId}&limit=200`);
        const data = res.assessments || res;
        setAssessments(data);
      } catch (error) {
        console.error("Failed to fetch risk assessments:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [selectedStoreId]);

  const filteredByLevel = selectedLevel === "all"
    ? assessments
    : assessments.filter(a => a.level === selectedLevel);

  const getScoreColor = (level: string) => {
    const r = RISK_LEVELS.find(l => l.level === level);
    return r?.color || "outline";
  };

  const getConfidenceDisplay = (confidence: string) => {
    const variants: Record<string, { variant: "default" | "secondary" | "outline"; color: string }> = {
      HIGH: { variant: "default", color: "text-green-600" },
      MEDIUM: { variant: "secondary", color: "text-yellow-600" },
      LOW: { variant: "outline", color: "text-muted-foreground" },
    };
    return variants[confidence] || { variant: "outline", color: "text-muted-foreground" };
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Risk Board</h1>
        <p className="text-sm text-muted-foreground">
          Review batch risk assessments and recommended actions
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <Button
          size="sm"
          variant={selectedLevel === "all" ? "default" : "outline"}
          onClick={() => setSelectedLevel("all")}
        >
          All ({assessments.length})
        </Button>
        {RISK_LEVELS.map(({ level }) => (
          <Button
            key={level}
            size="sm"
            variant={selectedLevel === level ? "default" : "outline"}
            onClick={() => setSelectedLevel(level)}
            className="gap-1.5"
          >
            <Badge variant={getScoreColor(level) as any}>{level.replace("_", " ")}</Badge>
            <span>{assessments.filter(a => a.level === level).length}</span>
          </Button>
        ))}
      </div>

      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Risk Assessment Summary</CardTitle>
            <CardDescription>
              Sorted by risk score, highest priority first
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Product</TableHead>
                  <TableHead>Batch ID</TableHead>
                  <TableHead>Score</TableHead>
                  <TableHead>Level</TableHead>
                  <TableHead>Confidence</TableHead>
                  <TableHead>Limitation</TableHead>
                  <TableHead>Last Updated</TableHead>
                  <TableHead>Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredByLevel.slice(0, 50).map((assessment) => (
                  <TableRow key={assessment._id}>
                    <TableCell>
                      <div>
                        <div className="font-medium">{assessment.product?.name || "Unknown"}</div>
                        <div className="text-sm text-muted-foreground">{assessment.product?.sku}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <code className="text-sm">{assessment.batchId.slice(0, 8)}...</code>
                    </TableCell>
                    <TableCell>
                      {assessment.score !== null
                        ? <span className="font-mono text-lg font-bold">{assessment.score}</span>
                        : <span className="text-muted-foreground">N/A</span>}
                    </TableCell>
                    <TableCell>
                      <Badge variant={getScoreColor(assessment.level) as any}>
                        {assessment.level.replace("_", " ")}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <span className={getConfidenceDisplay(assessment.confidence).color}>
                        {assessment.confidence}
                      </span>
                    </TableCell>
                    <TableCell>
                      {assessment.limitations.length > 0
                        ? <span className="text-muted-foreground text-xs">{assessment.limitations.join(", ")}</span>
                        : <CheckCircle className="h-4 w-4 text-green-600" />}
                    </TableCell>
                    <TableCell>
                      {formatDate(assessment.assessedAt)}
                    </TableCell>
                    <TableCell>
                      <Button asChild size="sm">
                        <a href={`/investigation/${assessment.batchId}`}>View</a>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {filteredByLevel.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8">
                      No assessments found for the selected criteria
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}