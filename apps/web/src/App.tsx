import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/toaster";
import { SplashScreen } from "@/components/splash-screen";

// Pages
import { OverviewPage } from "@/pages/overview";
import { HomePage } from "@/pages/home";
import { InventoryPage } from "@/pages/inventory";
import { ImportsPage } from "@/pages/imports";
import { RiskBoardPage } from "@/pages/risk-board";
import { InvestigationPage } from "@/pages/investigation";
import { ApprovalPage } from "@/pages/approval";
import { HistoryPage } from "@/pages/history";
import { ReportsPage } from "@/pages/reports";
import { SettingsPage } from "@/pages/settings";
import { LoginPage } from "@/pages/login";
import { WelcomePage } from "@/pages/welcome";

// Components
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Sidebar } from "@/components/sidebar";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    return typeof window !== "undefined" && window.sessionStorage.getItem("spoilsense-auth") === "true";
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Warm up API health check on load
    fetch("/api/v1/health", { credentials: "include" }).catch(() => {});
    // Show the branded splash screen for at least 2 seconds on app load
    const timer = setTimeout(() => setIsLoading(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  const handleLogin = () => {
    window.sessionStorage.setItem("spoilsense-auth", "true");
    setIsAuthenticated(true);
  };

  const handleLogout = () => {
    window.sessionStorage.removeItem("spoilsense-auth");
    setIsAuthenticated(false);
  };

  if (isLoading) {
    return <SplashScreen />;
  }

  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="light"
      enableSystem
      disableTransitionOnChange
    >
      <BrowserRouter>
        <div className="flex min-h-screen flex-col">
          <Header isAuthenticated={isAuthenticated} onLogout={handleLogout} />
          <div className="flex flex-1">
            {isAuthenticated && <Sidebar />}
            <main className="flex-1 min-w-0">
              <Routes>
                <Route path="/welcome" element={<WelcomePage />} />
                <Route path="/login" element={<LoginPage onLogin={handleLogin} />} />
                <Route
                  path="/"
                  element={isAuthenticated ? <Navigate to="/home" /> : <Navigate to="/welcome" />}
                />
                <Route
                  path="/home"
                  element={isAuthenticated ? <HomePage /> : <Navigate to="/welcome" />}
                />
                <Route
                  path="/overview"
                  element={isAuthenticated ? <OverviewPage /> : <Navigate to="/welcome" />}
                />
                <Route
                  path="/inventory"
                  element={isAuthenticated ? <InventoryPage /> : <Navigate to="/welcome" />}
                />
                <Route
                  path="/imports"
                  element={isAuthenticated ? <ImportsPage /> : <Navigate to="/welcome" />}
                />
                <Route
                  path="/risk-board"
                  element={isAuthenticated ? <RiskBoardPage /> : <Navigate to="/welcome" />}
                />
                <Route
                  path="/investigation/:batchId"
                  element={isAuthenticated ? <InvestigationPage /> : <Navigate to="/welcome" />}
                />
                <Route
                  path="/approval"
                  element={isAuthenticated ? <ApprovalPage /> : <Navigate to="/welcome" />}
                />
                <Route
                  path="/history"
                  element={isAuthenticated ? <HistoryPage /> : <Navigate to="/welcome" />}
                />
                <Route
                  path="/reports"
                  element={isAuthenticated ? <ReportsPage /> : <Navigate to="/welcome" />}
                />
                <Route
                  path="/settings"
                  element={isAuthenticated ? <SettingsPage /> : <Navigate to="/welcome" />}
                />
              </Routes>
            </main>
          </div>
          <Footer />
          <Toaster />
        </div>
      </BrowserRouter>
    </ThemeProvider>
  );
}

export default App;