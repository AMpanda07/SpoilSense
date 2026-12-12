import { Link, useLocation } from "react-router-dom";
import {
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
  { name: "Overview", to: "/overview", icon: LayoutDashboard },
  { name: "Inventory", to: "/inventory", icon: Package },
  { name: "Risk Board", to: "/risk-board", icon: AlertTriangle },
  { name: "Imports", to: "/imports", icon: Upload },
  { name: "Approval", to: "/approval", icon: CheckCircle },
  { name: "History", to: "/history", icon: History },
  { name: "Reports", to: "/reports", icon: BarChart3 },
  { name: "Settings", to: "/settings", icon: Settings },
];

export function Sidebar() {
  const location = useLocation();

  return (
    <nav className="hidden lg:block w-14 bg-background border-r flex-col h-full">
      <nav className="flex-1 overflow-y-auto py-4 px-2">
        <ul className="space-y-1">
          {navigation.map(({ name, to, icon: Icon }) => {
            const isActive = location.pathname === to;
            return (
              <li key={name}>
                <Link
                  to={to}
                  className={`flex h-10 w-10 items-center justify-center rounded-lg transition-colors hover:bg-muted/50 ${
                    isActive ? "bg-muted" : ""
                  }`}
                  title={name}
                >
                  <Icon className="h-5 w-5" />
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </nav>
  );
}