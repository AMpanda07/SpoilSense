import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { CheckCircle, X, RefreshCw, AlertTriangle, ExternalLink } from "lucide-react";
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

type StatusFilter = "PENDING_APPROVAL" | "APPROVED" | "REJECTED" | "ALL";

const ACTION_TYPE_LABELS: Record<string, string> = {
  DISPOSE: "Dispose Inventory",
  REDUCE_PRICE: "Discount Price",
  RELOCATE: "Relocate Stock",
  HOLD: "Hold for Later",
  REORDER: "Place Order",
};

const RISK_BADGE_VARIANT: Record<string, "destructive" | "default" | "secondary" | "outline"> = {
  CRITICAL: "destructive",
  HIGH: "default",
  MEDIUM: "secondary",
  LOW: "outline",
};

export function ApprovalPage() {
  const [loading, setLoading] = useState(true);
  const [proposals, setProposals] = useState<ActionProposal[]>([]);
  const [filter, setFilter] = useState<StatusFilter>("PENDING_APPROVAL");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editedRationale, setEditedRationale] = useState("");
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const storeId = "default-store";
        const res = await apiClient.get<{ proposals: ActionProposal[] }>(`/proposals?storeId=${storeId}`);
        setProposals(res.proposals || []);
      } catch (error) {
        console.error("Failed to fetch proposals:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const updateLocalStatus = (id: string, status: string, newRationale?: string) => {
    setProposals((prev) =>
      prev.map((p) =>
        p._id === id
          ? { ...p, status, rationale: newRationale ? newRationale : p.rationale }
          : p
      )
    );
  };

  const handleApprove = async (proposal: ActionProposal) => {
    setBusyId(proposal._id);
    try {
      await apiClient.post(`/proposals/${proposal._id}/approve`, { decision: "APPROVE" });
      updateLocalStatus(proposal._id, "APPROVED");
      setFeedback(`Approved: "${proposal.title}"`);
    } catch (error) {
      console.error("Failed to approve:", error);
    } finally {
      setBusyId(null);
    }
  };

  const handleReject = async (proposal: ActionProposal, reason?: string) => {
    setBusyId(proposal._id);
    try {
      await apiClient.post(`/proposals/${proposal._id}/reject`, { reason });
      updateLocalStatus(proposal._id, "REJECTED");
      setRejectingId(null);
      setRejectReason("");
      setFeedback(`Rejected: "${proposal.title}"`);
    } catch (error) {
      console.error("Failed to reject:", error);
    } finally {
      setBusyId(null);
    }
  };

  const handleEditAndApprove = async (proposal: ActionProposal) => {
    setBusyId(proposal._id);
    try {
      const trimmed = editedRationale.trim();
      await apiClient.post(`/proposals/${proposal._id}/approve`, {
        decision: "EDIT",
        editedPayload: {
          ...proposal.payload,
          ...(trimmed ? { editedRationale: trimmed } : {}),
        },
      });
      updateLocalStatus(proposal._id, "APPROVED", trimmed || proposal.rationale);
      setEditingId(null);
      setEditedRationale("");
      setFeedback(`Approved with edits: "${proposal.title}"`);
    } catch (error) {
      console.error("Failed to edit and approve:", error);
    } finally {
      setBusyId(null);
    }
  };

  const counts = {
    PENDING_APPROVAL: proposals.filter((p) => p.status === "PENDING_APPROVAL").length,
    APPROVED: proposals.filter((p) => p.status === "APPROVED").length,
    REJECTED: proposals.filter((p) => p.status === "REJECTED").length,
    ALL: proposals.length,
  };

  const visibleProposals =
    filter === "ALL" ? proposals : proposals.filter((p) => p.status === filter);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Approval Center</h1>
          <p className="text-sm text-muted-foreground">
            Review, edit, approve, or reject AI-proposed actions before execution
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: "PENDING_APPROVAL", label: "Pending" },
              { key: "APPROVED", label: "Approved" },
              { key: "REJECTED", label: "Rejected" },
              { key: "ALL", label: "All" },
            ] as const
          ).map(({ key, label }) => (
            <Button
              key={key}
              size="sm"
              variant={filter === key ? "default" : "outline"}
              onClick={() => setFilter(key)}
            >
              {label} ({counts[key]})
            </Button>
          ))}
        </div>
      </div>

      {feedback && (
        <div className="flex items-center justify-between rounded-lg border border-primary/30 bg-primary/10 px-4 py-2.5 text-sm">
          <span className="font-medium">{feedback}</span>
          <Button variant="ghost" size="sm" onClick={() => setFeedback(null)}>
            Dismiss
          </Button>
        </div>
      )}

      {visibleProposals.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <CheckCircle className="h-12 w-12 mx-auto text-primary opacity-70 mb-4" />
            <h3 className="text-lg font-medium mb-1">
              {filter === "PENDING_APPROVAL" ? "All Clear!" : "No Proposals Here"}
            </h3>
            <p className="text-sm text-muted-foreground">
              {filter === "PENDING_APPROVAL"
                ? "No pending proposals to review. All recommendations have been processed."
                : "No proposals match the selected filter."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {visibleProposals.map((proposal) => {
            const isPending = proposal.status === "PENDING_APPROVAL";
            const isBusy = busyId === proposal._id;

            return (
              <Card key={proposal._id} className="overflow-hidden">
                <CardHeader className="pb-3">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <Badge variant="secondary">
                          {ACTION_TYPE_LABELS[proposal.actionType] || proposal.actionType}
                        </Badge>
                        <Badge variant={RISK_BADGE_VARIANT[proposal.payload.riskLevel] || "outline"}>
                          {proposal.payload.riskLevel} ({proposal.payload.riskScore}/100)
                        </Badge>
                      </div>
                      <CardTitle className="text-lg sm:text-xl pt-1">{proposal.title}</CardTitle>
                      <CardDescription>
                        {proposal.product?.name || "Unknown Product"} • {formatDate(proposal.createdAt)}
                      </CardDescription>
                    </div>
                    <Badge
                      variant={
                        proposal.status === "APPROVED"
                          ? "default"
                          : proposal.status === "REJECTED"
                          ? "destructive"
                          : "outline"
                      }
                      className="self-start shrink-0"
                    >
                      {proposal.status.replace("_", " ")}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  <div className="rounded-lg bg-muted/50 p-3 text-sm space-y-1">
                    <div className="font-medium">Why this is recommended</div>
                    <p className="text-muted-foreground">{proposal.rationale}</p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                    <div className="rounded-md border p-3">
                      <div className="text-xs text-muted-foreground mb-1">Expected Impact</div>
                      <div className="font-medium">{proposal.expectedImpact}</div>
                    </div>
                    <div className="rounded-md border p-3">
                      <div className="text-xs text-muted-foreground mb-1">Key Assumptions</div>
                      <ul className="list-disc list-inside space-y-0.5 text-muted-foreground">
                        {proposal.assumptions?.length ? (
                          proposal.assumptions.map((a, i) => <li key={i}>{a}</li>)
                        ) : (
                          <li>Standard store operating conditions</li>
                        )}
                      </ul>
                    </div>
                    <div className="rounded-md border p-3">
                      <div className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        Possible Causes
                      </div>
                      <ul className="list-disc list-inside space-y-0.5 text-muted-foreground">
                        {proposal.payload.possibleCauses?.length ? (
                          proposal.payload.possibleCauses.map((c, i) => <li key={i}>{c}</li>)
                        ) : (
                          <li>Velocity & expiry mismatch</li>
                        )}
                      </ul>
                    </div>
                  </div>

                  {editingId === proposal._id && (
                    <div className="space-y-3 pt-3 border-t">
                      <div>
                        <Label htmlFor={`edited-rationale-${proposal._id}`}>
                          Edit Rationale / Notes
                        </Label>
                        <Textarea
                          id={`edited-rationale-${proposal._id}`}
                          value={editedRationale}
                          onChange={(e) => setEditedRationale(e.target.value)}
                          placeholder="Adjust the rationale or discount terms before approving..."
                          rows={3}
                          className="mt-1.5"
                        />
                      </div>
                      <div className="flex flex-wrap gap-2 justify-end">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={isBusy}
                          onClick={() => {
                            setEditingId(null);
                            setEditedRationale("");
                          }}
                        >
                          Cancel
                        </Button>
                        <Button
                          size="sm"
                          disabled={isBusy}
                          onClick={() => handleEditAndApprove(proposal)}
                        >
                          <CheckCircle className="mr-2 h-4 w-4" />
                          Approve with Edits
                        </Button>
                      </div>
                    </div>
                  )}

                  {rejectingId === proposal._id && (
                    <div className="space-y-3 pt-3 border-t">
                      <div>
                        <Label htmlFor={`reject-reason-${proposal._id}`}>
                          Rejection Reason (optional)
                        </Label>
                        <Textarea
                          id={`reject-reason-${proposal._id}`}
                          value={rejectReason}
                          onChange={(e) => setRejectReason(e.target.value)}
                          placeholder="e.g., Already discounted in-store, or supplier credit pending..."
                          rows={2}
                          className="mt-1.5"
                        />
                      </div>
                      <div className="flex flex-wrap gap-2 justify-end">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={isBusy}
                          onClick={() => {
                            setRejectingId(null);
                            setRejectReason("");
                          }}
                        >
                          Cancel
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          disabled={isBusy}
                          onClick={() => handleReject(proposal, rejectReason || undefined)}
                        >
                          <X className="mr-2 h-4 w-4" />
                          Confirm Reject
                        </Button>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t">
                    <Button asChild variant="ghost" size="sm">
                      <Link to={`/investigation/${proposal.batchId}`}>
                        <ExternalLink className="mr-1.5 h-3.5 w-3.5" />
                        Inspect Batch
                      </Link>
                    </Button>

                    {isPending && editingId !== proposal._id && rejectingId !== proposal._id && (
                      <div className="flex flex-wrap gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={isBusy}
                          onClick={() => {
                            setRejectingId(null);
                            setEditingId(proposal._id);
                            setEditedRationale(proposal.rationale);
                          }}
                        >
                          <RefreshCw className="mr-1.5 h-3.5 w-3.5" />
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          disabled={isBusy}
                          onClick={() => {
                            setEditingId(null);
                            setRejectingId(proposal._id);
                            setRejectReason("");
                          }}
                        >
                          <X className="mr-1.5 h-3.5 w-3.5" />
                          Reject
                        </Button>
                        <Button
                          size="sm"
                          disabled={isBusy}
                          onClick={() => handleApprove(proposal)}
                        >
                          <CheckCircle className="mr-1.5 h-3.5 w-3.5" />
                          Approve
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
