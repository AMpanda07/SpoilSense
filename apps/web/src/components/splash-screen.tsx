import { Loader2, Package } from "lucide-react";

export function SplashScreen() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-background px-4">
      <div className="flex flex-col items-center gap-4">
        <div className="flex h-20 w-20 items-center justify-center rounded-full bg-primary/15 text-primary">
          <Package className="h-10 w-10" />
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
