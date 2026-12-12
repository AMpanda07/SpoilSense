import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Package } from "lucide-react";

interface LoginPageProps {
  onLogin: () => void;
}

export function LoginPage({ onLogin }: LoginPageProps) {
  const [email, setEmail] = useState("manager@samplegrocery.com");
  const [password, setPassword] = useState("demo1234");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const completeLogin = () => {
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onLogin();
      navigate("/overview", { replace: true });
    }, 250);
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    completeLogin();
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-8rem)] w-full items-center justify-center px-4 py-8">
      <Card className="w-full max-w-md shadow-sm">
        <CardHeader className="space-y-2 text-center pb-4">
          <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-full bg-primary/15 text-primary">
            <Package className="h-7 w-7" />
          </div>
          <CardTitle className="text-2xl sm:text-3xl font-bold">SPOIL-SENSE</CardTitle>
          <CardDescription className="text-base">
            Sign in to manage perishable inventory and approvals
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-base sm:text-sm">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="manager@samplegrocery.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password" className="text-base sm:text-sm">Password</Label>
              <Input
                id="password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Signing in..." : "Sign In"}
            </Button>
          </form>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">Demo Access</span>
            </div>
          </div>

          <Button
            type="button"
            variant="outline"
            className="w-full"
            disabled={loading}
            onClick={completeLogin}
          >
            Continue as Demo Manager
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
