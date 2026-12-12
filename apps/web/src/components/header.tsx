import { Link, useLocation } from "react-router-dom";
import {
  Menu,
  X,
  Package,
  LayoutDashboard,
  BarChart3,
  Upload,
  AlertTriangle,
  CheckCircle,
  History,
  Settings,
  Sun,
  Moon,
} from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useTheme } from "@/components/theme-provider";

const navigation = [
  { name: "Overview", to: "/overview", icon: LayoutDashboard },
  { name: "Risk Board", to: "/risk-board", icon: AlertTriangle },
  { name: "Approvals", to: "/approval", icon: CheckCircle },
  { name: "Inventory", to: "/inventory", icon: Package },
  { name: "Imports", to: "/imports", icon: Upload },
  { name: "Reports", to: "/reports", icon: BarChart3 },
  { name: "History", to: "/history", icon: History },
  { name: "Settings", to: "/settings", icon: Settings },
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();

  return (
    <header className="sticky top-0 z-40 flex h-14 items-center justify-between gap-4 border-b bg-background/95 backdrop-blur px-4 lg:px-6">
      <div className="flex items-center gap-3">
        <Button
          variant="outline"
          size="icon"
          className="lg:hidden"
          onClick={() => setMenuOpen(true)}
          aria-label="Open navigation"
        >
          <Menu className="h-4 w-4" />
        </Button>
        <Link to="/overview" className="flex items-center gap-2">
          <Package className="h-5 w-5 text-primary" />
          <span className="font-bold tracking-tight">SPOIL-SENSE</span>
        </Link>
      </div>

      <div className="flex items-center gap-2">
        <Badge variant="secondary" className="hidden sm:inline-flex font-normal">
          Sample Grocery Store
        </Badge>
        <Badge variant="outline" className="text-xs">
          Demo Mode
        </Badge>
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        >
          {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </Button>
      </div>

      {menuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMenuOpen(false)}
          />
          <nav className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col gap-2 bg-background p-4 shadow-lg border-r">
            <div className="flex items-center justify-between pb-3 border-b">
              <Link
                to="/overview"
                className="flex items-center gap-2"
                onClick={() => setMenuOpen(false)}
              >
                <Package className="h-5 w-5 text-primary" />
                <span className="font-bold">SPOIL-SENSE</span>
              </Link>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <ul className="space-y-1 pt-2">
              {navigation.map(({ name, to, icon: Icon }) => {
                const isActive = location.pathname === to;
                return (
                  <li key={name}>
                    <Link
                      to={to}
                      onClick={() => setMenuOpen(false)}
                      className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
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
        </div>
      )}
    </header>
  );
}
