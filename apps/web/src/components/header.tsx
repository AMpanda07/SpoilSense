import { Link, useLocation, useNavigate } from "react-router-dom";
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
  LogOut,
} from "lucide-react";
import { useState } from "react";
import { createPortal } from "react-dom";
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

interface HeaderProps {
  isAuthenticated?: boolean;
  onLogout?: () => void;
}

export function Header({ isAuthenticated = true, onLogout }: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { theme, toggleTheme } = useTheme();

  const handleLogout = () => {
    setMenuOpen(false);
    onLogout?.();
    navigate("/login", { replace: true });
  };

  return (
    <header className="sticky top-0 z-40 flex h-16 sm:h-14 items-center justify-between gap-3 border-b bg-background/95 backdrop-blur px-4 lg:px-6">
      <div className="flex items-center gap-3">
        {isAuthenticated && (
          <Button
            variant="outline"
            size="icon"
            className="lg:hidden"
            onClick={() => setMenuOpen(true)}
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" />
          </Button>
        )}
        <Link to={isAuthenticated ? "/overview" : "/welcome"} className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-emerald-600 text-primary-foreground shadow-sm">
            <Package className="h-4 w-4" />
          </div>
          <span className="text-lg sm:text-base font-bold tracking-tight">SPOIL-SENSE</span>
        </Link>
      </div>

      <div className="flex items-center gap-2">
        <Badge variant="outline" className="hidden sm:inline-flex items-center gap-1.5 font-normal text-xs">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
          </span>
          Live
        </Badge>
        <Button
          variant="ghost"
          size="icon"
          onClick={toggleTheme}
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        >
          {theme === "dark" ? <Sun className="h-5 w-5 sm:h-4 sm:w-4" /> : <Moon className="h-5 w-5 sm:h-4 sm:w-4" />}
        </Button>
        {isAuthenticated && onLogout && (
          <Button
            variant="ghost"
            size="icon"
            className="hidden sm:inline-flex"
            onClick={handleLogout}
            aria-label="Sign out"
            title="Sign out"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        )}
      </div>

      {isAuthenticated && menuOpen &&
        createPortal(
          <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setMenuOpen(false)}
          />
          <nav className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col justify-between bg-background p-4 shadow-lg border-r">
            <div>
              <div className="flex items-center justify-between pb-3 border-b">
                <Link
                  to="/overview"
                  className="flex items-center gap-2.5"
                  onClick={() => setMenuOpen(false)}
                >
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-emerald-600 text-primary-foreground shadow-sm">
                    <Package className="h-4 w-4" />
                  </div>
                  <span className="text-lg font-bold">SPOIL-SENSE</span>
                </Link>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setMenuOpen(false)}
                  aria-label="Close navigation"
                >
                  <X className="h-5 w-5" />
                </Button>
              </div>
              <ul className="space-y-1 pt-3">
                {navigation.map(({ name, to, icon: Icon }) => {
                  const isActive = location.pathname === to;
                  return (
                    <li key={name}>
                      <Link
                        to={to}
                        onClick={() => setMenuOpen(false)}
                        className={`flex items-center gap-3 rounded-lg px-3.5 py-3 text-base font-medium transition-colors ${
                          isActive
                            ? "bg-primary/10 text-primary"
                            : "text-muted-foreground hover:bg-muted hover:text-foreground"
                        }`}
                      >
                        <Icon className="h-5 w-5 shrink-0" />
                        <span>{name}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>

            {onLogout && (
              <div className="pt-3 border-t">
                <Button
                  variant="outline"
                  className="w-full justify-start gap-3"
                  onClick={handleLogout}
                >
                  <LogOut className="h-5 w-5" />
                  Sign Out
                </Button>
              </div>
            )}
          </nav>
        </div>,
        document.body
      )}
    </header>
  );
}
