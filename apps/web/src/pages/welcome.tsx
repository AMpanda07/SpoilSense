import { useNavigate } from "react-router-dom";
import { Package } from "lucide-react";
import { Button } from "@/components/ui/button";

export function WelcomePage() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-[calc(100vh-8rem)] w-full flex-col items-center justify-center bg-primary px-4 py-10 text-center text-primary-foreground">
      <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white/15">
        <Package className="h-10 w-10" />
      </div>
      <h1 className="mt-5 text-2xl font-bold tracking-tight">SPOIL-SENSE</h1>
      <p className="mt-3 max-w-md text-base leading-relaxed text-primary-foreground/90">
        Cut food waste and protect your margins with AI-powered inventory
        insights. Track expiry risks and approve smart actions before stock
        spoils.
      </p>
      <Button
        size="lg"
        className="mt-8 h-12 bg-white px-10 text-base font-semibold text-primary shadow-lg shadow-black/10 hover:bg-white/90"
        onClick={() => navigate("/login")}
      >
        Let's Start
      </Button>
    </div>
  );
}
