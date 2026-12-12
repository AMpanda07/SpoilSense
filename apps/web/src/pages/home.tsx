import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckCircle,
  Clock,
  History,
  LayoutDashboard,
  Package,
  Upload,
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { apiClient } from "@/lib/api";
import { LoadingSpinner } from "@/components/loading-spinner";

interface StoreOverview {
  totalProducts: number;
  totalBatches: number;
  expiringSoon: number;
  criticalRisk: number;
  lowStock: number;
}

const quickActions = [
  {
    name: "Import Inventory",
    to: "/imports",
    icon: Upload,
    description: "Upload inventory, sales and storage CSVs.",
  },
  {
    name: "Risk Board",
    to: "/risk-board",
    icon: AlertTriangle,
    description: "See which batches need attention first.",
  },
  {
    name: "Approvals",
    to: "/approval",
    icon: CheckCircle,
    description: "Review AI-suggested actions before execution.",
  },
  {
    name: "Overview",
    to: "/overview",
    icon: LayoutDashboard,
    description: "Daily priorities and risk distribution.",
  },
  {
    name: "Reports",
    to: "/reports",
    icon: BarChart3,
    description: "Results from completed agent runs.",
  },
  {
    name: "History",
    to: "/history",
    icon: History,
    description: "Every run and decision, fully audited.",
  },
];

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export function HomePage() {
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<StoreOverview | null>(null);
  const [pendingApprovals, setPendingApprovals] = useState(0);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [storeRes, proposalRes] = await Promise.all([
          apiClient.get<StoreOverview>("/stores"),
          apiClient.get<{ proposals: { status: string }[] }>(
            "/proposals?storeId=default-store"
          ),
        ]);
        setOverview(storeRes);
        setPendingApprovals(
          (proposalRes.proposals || []).filter((p) => p.status === "PENDING_APPROVAL")
            .length
        );
      } catch (error) {
        console.error("Failed to fetch home data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <LoadingSpinner />;

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-6 space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
          {getGreeting()} 👋
        </h1>
        <p className="text-sm text-muted-foreground">
          Here's what's happening in your store today.
        </p>
      </div>

      <Card
        className={
          pendingApprovals > 0
            ? "border-primary/40 bg-primary/5"
            : "border-dashed"
        }
      >
        <CardContent className="flex flex-col sm:flex-row sm:items-center gap-4 p-5">
          <div className="flex-1">
            <CardTitle className="text-base sm:text-lg">
              {pendingApprovals > 0
                ? `${pendingApprovals} action${pendingApprovals === 1 ? "" : "s"} waiting for your approval`
                : "You're all caught up"}
            </CardTitle>
            <CardDescription className="mt-1">
              {pendingApprovals > 0
                ? "Review AI-suggested markdowns and keep perishable stock moving."
                : "No pending approvals right now. New suggestions appear after an agent run."}
            </CardDescription>
          </div>
          <Button asChild size="sm" className="shrink-0">
            <Link to="/approval">
              {pendingApprovals > 0 ? "Review now" : "Open approvals"}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Link>
          </Button>
        </CardContent>
      </Card>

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

      <div>
        <h2 className="text-lg font-semibold tracking-tight">Quick actions</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {quickActions.map(({ name, to, icon: Icon, description }) => (
            <Link key={to} to={to} className="group">
              <Card className="h-full transition-all group-hover:-translate-y-0.5 group-hover:shadow-md">
                <CardContent className="flex items-start gap-3 p-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1 text-sm font-semibold">
                      {name}
                      <ArrowRight className="h-3.5 w-3.5 opacity-0 transition-opacity group-hover:opacity-100" />
                    </div>
                    <div className="mt-0.5 text-sm text-muted-foreground">
                      {description}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
