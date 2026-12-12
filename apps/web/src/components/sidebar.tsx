import { Link, useLocation } from "react-router-dom";
import {
  Home,
  LayoutDashboard,
  Package,
  BarChart3,
  Upload,
  AlertTriangle,
  CheckCircle,
  History,
  Settings,
} from "lucide-react";

const navigation = [
  { name: "Home", to: "/home", icon: Home },
  { name: "Overview", to: "/overview", icon: LayoutDashboard },
  { name: "Risk Board", to: "/risk-board", icon: AlertTriangle },
  { name: "Approvals", to: "/approval", icon: CheckCircle },
  { name: "Inventory", to: "/inventory", icon: Package },
  { name: "Imports", to: "/imports", icon: Upload },
  { name: "Reports", to: "/reports", icon: BarChart3 },
  { name: "History", to: "/history", icon: History },
  { name: "Settings", to: "/settings", icon: Settings },
];

export function Sidebar() {
  const location = useLocation();

  return (
    <aside className="hidden lg:flex w-60 flex-col border-r bg-background">
      <nav className="flex-1 overflow-y-auto py-4 px-3">
        <ul className="space-y-1">
          {navigation.map(({ name, to, icon: Icon }) => {
            const isActive = location.pathname === to;
            return (
              <li key={name}>
                <Link
                  to={to}
                  className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-primary/10 text-primary"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{name}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
}
