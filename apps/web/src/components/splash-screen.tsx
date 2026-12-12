import { Loader2, Package } from "lucide-react";

export function SplashScreen() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center gap-6 bg-background px-4">
      <div className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary/10 blur-3xl" />
      <div className="flex flex-col items-center gap-4">
        <div className="relative flex items-center justify-center">
          <span className="absolute h-20 w-20 animate-ping rounded-2xl bg-primary/20" />
          <div className="relative flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-emerald-600 text-primary-foreground shadow-lg shadow-primary/30">
            <Package className="h-10 w-10" />
          </div>
        </div>
        <div className="text-center">
          <h1 className="text-2xl font-bold tracking-tight">SPOIL-SENSE</h1>
          <p className="text-sm text-muted-foreground">
            Reducing food waste with AI
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span className="text-sm">Loading...</span>
      </div>
    </div>
  );
}
