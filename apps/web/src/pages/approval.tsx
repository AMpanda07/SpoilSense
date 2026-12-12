import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { AlertCircle, Package, Calendar, CheckCircle, X, RefreshCw } from "lucide-react";
import { apiClient } from "@/lib/api";
import { formatDate } from "@/lib/utils";
import { LoadingSpinner } from "@/components/loading-spinner";

interface ActionProposal {
  _id: string;
  productId: string;
  batchId: string;
  actionType: string;
  title: string;
  rationale: string;
  assumptions: string[];
  expectedImpact: string;
  payload: {
    caseSummary: string;
    possibleCauses: string[];
    uncertainties: string[];
    riskScore: number;
    riskLevel: string;
  };
  status: string;
  createdAt: string;
  product?: { name: string; category: string; sku: string };
}

const ACTION_TYPE_LABELS: Record<string, string> = {
  DISPOSE: "Dispose Inventory",
  REDUCE_PRICE: "Discount Price",
  RELOCATE: "Relocate Stock",
  HOLD: "Hold for Later",
  REORDER: "Place Order",
};

export function ApprovalPage() {
  const [loading, setLoading] = useState(true);
  const [proposals, setProposals] = useState<ActionProposal[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editedPayload, setEditedPayload] = useState<Record<string, unknown>>({});
  const [loadOptions, setLoadOptions] = useState<{
    reason: string;
    payload: Record<string, unknown>;
  } | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const storeId = "default-store";
        const res = await apiClient.get<{ proposals: ActionProposal[] }>(`/proposals?storeId=${storeId}&status=PENDING_APPROVAL`);
        setProposals(res.proposals);
      } catch (error) {
        console.error("Failed to fetch proposals:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleApprove = async (proposal: ActionProposal) => {
    try {
      await apiClient.post(`/proposals/${proposal._id}/approve`, { decision: "APPROVE" });
      setProposals(prev => prev.filter(p => p._id !== proposal._id));
    } catch (error) {
      console.error("Failed to approve:", error);
    }
  };

  const handleReject = async (proposal: ActionProposal, reason?: string) => {
    try {
      await apiClient.post(`/proposals/${proposal._id}/reject`, { reason });
      setProposals(prev => prev.filter(p => p._id !== proposal._id));
    } catch (error) {
      console.error("Failed to reject:", error);
    }
  };

  const handleEdit = async (proposal: ActionProposal) => {
    try {
      await apiClient.post(`/proposals/${proposal._id}/approve`, { editedPayload });
      setProposals(prev => prev.filter(p => p._id !== proposal._id));
      setEditingId(null);
      setEditedPayload({});
    } catch (error) {
      console.error("Failed to edit and approve:", error);
    }
  };

  const startEdit = (proposal: ActionProposal) => {
    setEditingId(proposal._id);
    setEditedPayload({
      ...proposal.payload,
      editedRationale: "",
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditedPayload({});
    setLoadOptions(null);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-heading">Approval Center</h1>
        <p className="text-muted-foreground">
          Review and approve AI-generated recommendations
        </p>
      </div>

      {proposals.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <CheckCircle className="h-12 w-12 mx-auto text-green-600 opacity-50 mb-4" />
            <h3 className="text-lg font-medium mb-2">All Clear!</h3>
            <p className="text-muted-foreground">
              No pending proposals to review. All recommendations have been processed.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {proposals.map((proposal) => (
            <Card key={proposal._id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>{proposal.title}</CardTitle>
                    <CardDescription>
                      {proposal.product?.name || "Unknown Product"} • {proposal.actionType} • {formatDate(proposal.createdAt)}
                    </CardDescription>
                  </div>
                  <Badge variant="outline">{proposal.status.replace("_", " ")}</Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="text-sm font-medium mb-2">Rationale</div>
                  <div className="text-sm text-muted-foreground">{proposal.rationale}</div>
                </div>

                <div>
                  <div className="text-sm font-medium mb-2">Data Summary</div>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Risk Score</span>
                      <div className="font-medium">{proposal.payload.riskScore}</div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Risk Level</span>
                      <div><Badge>{proposal.payload.riskLevel}</Badge></div>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Expected Impact</span>
                      <div>{proposal.expectedImpact}</div>
                    </div>
                  </div>
                </div>

                {editingId === proposal._id ? (
                  <div className="space-y-4 pt-4 border-t">
                    <div>
                      <Label htmlFor={`edited-rationale-${proposal._id}`}>Edit Rationale (optional)</Label>
                      <Textarea
                        id={`edited-rationale-${proposal._id}`}
                        value={(editedPayload as any).editedRationale || ""}
                        onChange={(e) => setEditedPayload({
                          ...editedPayload,
                          editedRationale: e.target.value,
                          caseSummary: proposal.payload.caseSummary,
                          possibleCauses: proposal.payload.possibleCauses,
                          uncertainties: proposal.payload.uncertainties,
                        })}
                        placeholder="Override or add to the rationale..."
                        rows={3}
                      />
                    </div>
                    <div className="flex gap-2 justify-end">
                      <Button variant="outline" onClick={cancelEdit}>Cancel</Button>
                      <Button variant="destructive" onClick={() => handleReject(proposal, "Not approved")}>
                        Reject
                      </Button>
                      <Button onClick={() => handleEdit(proposal)}>Approve with Edits</Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex gap-2 pt-4 border-t justify-end">
                    <Button variant="ghost" size="sm" onClick={() => startEdit(proposal)}>
                      <RefreshCw className="mr-2 h-4 w-4" />
                      Edit & Approve
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => handleReject(proposal)}>
                      <X className="mr-2 h-4 w-4" />
                      Reject
                    </Button>
                    <Button size="sm" onClick={() => handleApprove(proposal)}>
                      <CheckCircle className="mr-2 h-4 w-4" />
                      Approve
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}