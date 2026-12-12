import { useNavigate } from "react-router-dom";
import { AlertTriangle, CheckCircle, Package } from "lucide-react";
import { Button } from "@/components/ui/button";

const features = [
  {
    icon: Package,
    title: "Track inventory",
    description: "Keep expiry dates and stock levels in one place.",
  },
  {
    icon: AlertTriangle,
    title: "Predict spoilage risk",
    description: "Spot items likely to be wasted before they spoil.",
  },
  {
    icon: CheckCircle,
    title: "Approve actions",
    description: "Review and approve AI-suggested markdowns.",
  },
];

export function WelcomePage() {
  const navigate = useNavigate();

  return (
    <div className="relative mx-auto flex min-h-[calc(100vh-8rem)] w-full max-w-3xl flex-col items-center justify-center px-4 py-8 text-center">
      <div className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-80 bg-[radial-gradient(45rem_20rem_at_50%_0%,hsl(var(--primary)/0.10),transparent)]" />

      <div className="relative animate-in fade-in slide-in-from-bottom-4 duration-500">
        <span className="absolute inset-0 -z-10 m-auto h-16 w-16 animate-ping rounded-2xl bg-primary/20" />
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-emerald-600 text-primary-foreground shadow-lg shadow-primary/25">
          <Package className="h-8 w-8" />
        </div>
      </div>

      <h1 className="mt-6 animate-in fade-in slide-in-from-bottom-4 text-4xl font-bold tracking-tight sm:text-5xl duration-500">
        Let's{" "}
        <span className="bg-gradient-to-r from-primary to-emerald-500 bg-clip-text text-transparent">
          Get Started
        </span>
      </h1>
      <p className="mt-4 max-w-lg animate-in fade-in slide-in-from-bottom-4 text-base text-muted-foreground sm:text-lg duration-700">
        Cut food waste and protect margins with AI-powered inventory insights
        for your store.
      </p>

      <div className="mt-10 grid w-full gap-4 sm:grid-cols-3">
        {features.map(({ icon: Icon, title, description }, i) => (
          <div
            key={title}
            className="group animate-in fade-in slide-in-from-bottom-4 rounded-xl border bg-card p-5 text-left shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md duration-500"
            style={{ animationDelay: `${150 + i * 100}ms` }}
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              <Icon className="h-5 w-5" />
            </div>
            <div className="mt-3 text-sm font-semibold">{title}</div>
            <div className="mt-1 text-sm text-muted-foreground">
              {description}
            </div>
          </div>
        ))}
      </div>

      <div className="mt-10 flex w-full max-w-xs animate-in fade-in slide-in-from-bottom-4 flex-col items-center gap-3 duration-700">
        <Button
          size="lg"
          className="w-full bg-gradient-to-r from-primary to-emerald-600 shadow-lg shadow-primary/25 transition-transform hover:scale-[1.02]"
          onClick={() => navigate("/login")}
        >
          Get Started
        </Button>
      </div>
    </div>
  );
}
