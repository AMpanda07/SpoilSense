import { Link } from "react-router-dom";
import { Menu, Package } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";

const navigation = [
  { name: "Overview", to: "/overview" },
  { name: "Inventory", to: "/inventory" },
  { name: "Risk Board", to: "/risk-board" },
  { name: "Imports", to: "/imports" },
  { name: "Approval", to: "/approval" },
  { name: "History", to: "/history" },
  { name: "Reports", to: "/reports" },
  { name: "Settings", to: "/settings" },
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="flex h-14 items-center gap-4 border-b bg-background px-4 lg:px-6">
      {/* Mobile menu */}
      {menuOpen && (
        <nav className="fixed inset-0 z-50 flex flex-col gap-4 bg-background p-6 lg:hidden">
          <Button
            variant="outline"
            size="icon"
            className="self-end"
            onClick={() => setMenuOpen(false)}
          >
            <Menu className="h-4 w-4 rotate-90" />
            <span className="sr-only">Close navigation</span>
          </Button>
          {navigation.map((item) => (
            <Link
              key={item.name}
              to={item.to}
              className="text-lg font-medium"
              onClick={() => setMenuOpen(false)}
            >
              {item.name}
            </Link>
          ))}
        </nav>
      )}
      <Button
        variant="outline"
        size="icon"
        className="lg:hidden"
        onClick={() => setMenuOpen(true)}
      >
        <Menu className="h-4 w-4" />
        <span className="sr-only">Toggle navigation</span>
      </Button>
      <Link to="/" className="flex items-center gap-2">
        <Package className="h-6 w-6" />
        <span className="font-bold">SPOIL-SENSE</span>
      </Link>
      <div className="ml-auto flex-1 items-center justify-between hidden md:flex">
        <nav className="flex items-center gap-4">
          {navigation.map((item) => (
            <Link
              key={item.name}
              to={item.to}
              className="text-sm font-medium hover:text-primary"
            >
              {item.name}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
