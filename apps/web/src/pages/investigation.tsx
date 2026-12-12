import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { AlertCircle, Package, Calendar, TrendingDown, AlertTriangle, CheckCircle } from "lucide-react";
import { apiClient } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { LoadingSpinner } from "@/components/loading-spinner";

interface Batch {
  _id: string;
  batchCode: string;
  productId: string;
  product?: { name: string; category: string; unit: string; sku: string };
  quantityAvailable: number;
  quantityReceived: number;
  receivedAt: string;
  expiryDate?: string;
  bestBeforeDate?: string;
  status: string;
}

interface RiskAssessment {
  _id: string;
  batchId: string;
  productId: string;
  score: number | null;
  level: string;
  confidence: string;
  limitations: string[];
  factors: Array<{ name: string; value: number; contribution: number }>;
  assessedAt: string;
  modelVersion: string;
}

interface ActionProposal {
  _id: string;
  actionType: string;
  title: string;
  rationale: string;
  assumptions: string[];
  expectedImpact: string;
  status: string;
  createdAt: string;
}

const RISK_FACTOR_ICONS: Record<string, React.ElementType> = {
  expiryUrgency: Calendar,
  stockCoverMismatch: Package,
  stockAge: AlertCircle,
  storageExcursion: AlertTriangle,
};

export function InvestigationPage() {
  const { batchId } = useParams<{ batchId: string }>();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [batch, setBatch] = useState<Batch | null>(null);
  const [risk, setRisk] = useState<RiskAssessment | null>(null);
  const [proposal, setProposal] = useState<ActionProposal | null>(null);
  const [loadingProposal, setLoadingProposal] = useState(false);

  useEffect(() => {
    if (!batchId) return;

    const fetchData = async () => {
      setLoading(true);
      try {
        const storeId = "default-store";
        
        const batchRes = await apiClient.get<{ batch?: Batch } | Batch>(`/batches/${batchId}`);
        setBatch("batch" in batchRes && batchRes.batch ? batchRes.batch : (batchRes as Batch));

        const riskRes = await apiClient.get<{ assessments: RiskAssessment[] }>(`/risk-assessments?storeId=${storeId}&batchId=${batchId}`);
        const riskData = riskRes.assessments.length > 0 ? riskRes.assessments[0] : null;
        if (riskData) setRisk(riskData);

        const proposalRes = await apiClient.get<{ proposals: ActionProposal[] }>(`/proposals?storeId=${storeId}&batchId=${batchId}`);
        const proposalData = proposalRes.proposals?.[0];
        if (proposalData) setProposal(proposalData);
      } catch (error) {
        console.error("Failed to fetch investigation data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [batchId]);

  const handleApprove = async () => {
    if (!proposal) return;
    setLoadingProposal(true);
    try {
      await apiClient.post(`/proposals/${proposal._id}/approve`, { decision: "APPROVE" });
    } catch (error) {
      console.error("Failed to approve:", error);
    } finally {
      setLoadingProposal(false);
    }
  };

  const handleReject = async (reason?: string) => {
    if (!proposal) return;
    setLoadingProposal(true);
    try {
      await apiClient.post(`/proposals/${proposal._id}/reject`, { reason });
    } catch (error) {
      console.error("Failed to reject:", error);
    } finally {
      setLoadingProposal(false);
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!batch) return <div className="container py-6">Batch not found</div>;

  const daysToExpiry = batch.expiryDate
    ? Math.ceil((new Date(batch.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : null;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 space-y-6">
      <div>
        <Button variant="ghost" onClick={() => navigate(-1)} className="mb-2">
          ← Back
        </Button>
        <h1 className="text-3xl font-bold tracking-heading">
          Investigation: {batch.batchCode}
        </h1>
        <p className="text-muted-foreground">
          Detailed analysis for {batch.product?.name || "Unknown Product"}
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Batch Details</CardTitle>
            <CardDescription>Product and inventory information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              <div>
                <div className="text-sm text-muted-foreground">Product</div>
                <div className="font-medium">{batch.product?.name || "Unknown"}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">SKU</div>
                <code className="font-mono">{batch.product?.sku}</code>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Category</div>
                <div>{batch.product?.category}</div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground">Batch Code</div>
                <div className="font-mono">{batch.batchCode}</div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-muted-foreground">Quantity</div>
                  <div className="font-medium">{batch.quantityAvailable} {batch.product?.unit}</div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">Received</div>
                  <div>{formatDate(batch.receivedAt)}</div>
                </div>
              </div>
              {daysToExpiry !== null && (
                <div>
                  <div className="text-sm text-muted-foreground">Status to Expiry</div>
                  <div>
                    {daysToExpiry < 0 ? (
                      <span className="text-destructive font-medium">EXPIRED</span>
                    ) : daysToExpiry <= 3 ? (
                      <span className="text-destructive font-medium">Expires in {daysToExpiry} days</span>
                    ) : (
                      <span>{daysToExpiry} days</span>
                    )}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Risk Assessment</CardTitle>
            <CardDescription>
              Score: {risk?.score ?? "N/A"} | Level: {risk?.level ?? "N/A"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {risk ? (
              <>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>Risk Score</span>
                    <span>{risk.score}</span>
                  </div>
                  <Progress value={risk.score ?? 0} className="h-2" />
                </div>

                <div>
                  <div className="text-sm font-medium mb-2">Factor Contributions</div>
                  <div className="space-y-2">
                    {risk.factors.map((factor, i) => {
                      const Icon = RISK_FACTOR_ICONS[factor.name] || AlertCircle;
                      return (
                        <div key={i} className="flex items-center justify-between text-sm">
                          <div className="flex items-center space-x-2">
                            <Icon className="h-4 w-4" />
                            <span>{factor.name.replace(/([A-Z])/g, " $1")}</span>
                          </div>
                          <div className="text-right">
                            <div className="font-medium">{factor.value.toFixed(1)}</div>
                            <div className="text-xs text-muted-foreground">
                              +{factor.contribution.toFixed(2)} to score
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {risk.limitations.length > 0 && (
                  <div>
                    <div className="text-sm font-medium mb-2">Data Limitations</div>
                    <div className="flex flex-wrap gap-1">
                      {risk.limitations.map((limit, i) => (
                        <Badge key={i} variant="outline" className="text-xs">{limit}</Badge>
                      ))}
                    </div>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                No risk assessment available. Run a new assessment.
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recommended Action</CardTitle>
            <CardDescription>AI-generated recommendation</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {proposal ? (
              <>
                <div>
                  <Badge
                    variant={proposal.status === "APPROVED" ? "default" :
                             proposal.status === "EXECUTED" ? "secondary" :
                             proposal.status === "REJECTED" ? "destructive" : "outline"}
                  >
                    {proposal.status.replace("_", " ")}
                  </Badge>
                </div>

                <div>
                  <div className="font-medium mb-2">{proposal.title}</div>
                  <div className="text-sm text-muted-foreground mb-2">{proposal.rationale}</div>
                  
                  {proposal.assumptions.length > 0 && (
                    <div className="text-sm">
                      <div className="font-medium mb-1">Assumptions</div>
                      <ul className="list-disc list-inside text-muted-foreground text-xs space-y-1">
                        {proposal.assumptions.map((a, i) => <li key={i}>{a}</li>)}
                      </ul>
                    </div>
                  )}
                </div>

                {proposal.assumptions.length > 0 && (
                  <div className="text-xs text-muted-foreground">
                    Expected Impact: {proposal.expectedImpact}
                  </div>
                )}

                {proposal.status === "PENDING_APPROVAL" && (
                  <div className="flex gap-2 pt-4">
                    <Button variant="outline" onClick={() => navigate("/approval")} asChild>
                      <a>Review All Proposals</a>
                    </Button>
                    <Button variant="destructive" onClick={() => handleReject("Not sure about this action")}>
                      Reject
                    </Button>
                    <Button onClick={handleApprove} disabled={loadingProposal}>
                      Approve
                    </Button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground mb-4">No action proposal generated for this batch</p>
                <Button>Run New Assessment</Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}