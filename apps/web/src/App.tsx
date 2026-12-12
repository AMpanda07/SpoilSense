import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/toaster";
import { LoadingSpinner } from "@/components/loading-spinner";

// Pages
import { OverviewPage } from "@/pages/overview";
import { InventoryPage } from "@/pages/inventory";
import { ImportsPage } from "@/pages/imports";
import { RiskBoardPage } from "@/pages/risk-board";
import { InvestigationPage } from "@/pages/investigation";
import { ApprovalPage } from "@/pages/approval";
import { HistoryPage } from "@/pages/history";
import { ReportsPage } from "@/pages/reports";
import { SettingsPage } from "@/pages/settings";
import { LoginPage } from "@/pages/login";

// Components
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { Sidebar } from "@/components/sidebar";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check auth status
    const checkAuth = async () => {
      try {
        const response = await fetch("/api/v1/health", { credentials: "include" });
        setIsAuthenticated(response.ok);
      } catch {
        setIsAuthenticated(false);
      }
      setIsLoading(false);
    };
    checkAuth();
  }, []);

  if (isLoading) {
    return <LoadingSpinner />;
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
          <Header />
          <div className="flex flex-1 items-start lg:grid lg:grid-cols-[250px_1fr] lg:min-h-screen">
            <Sidebar />
            <main className="flex-1">
              <Routes>
                <Route path="/login" element={<LoginPage onLogin={() => setIsAuthenticated(true)} />} />
                <Route
                  path="/"
                  element={isAuthenticated ? <Navigate to="/overview" /> : <Navigate to="/login" />}
                />
                <Route
                  path="/overview"
                  element={isAuthenticated ? <OverviewPage /> : <Navigate to="/login" />}
                />
                <Route
                  path="/inventory"
                  element={isAuthenticated ? <InventoryPage /> : <Navigate to="/login" />}
                />
                <Route
                  path="/imports"
                  element={isAuthenticated ? <ImportsPage /> : <Navigate to="/login" />}
                />
                <Route
                  path="/risk-board"
                  element={isAuthenticated ? <RiskBoardPage /> : <Navigate to="/login" />}
                />
                <Route
                  path="/investigation/:batchId"
                  element={isAuthenticated ? <InvestigationPage /> : <Navigate to="/login" />}
                />
                <Route
                  path="/approval"
                  element={isAuthenticated ? <ApprovalPage /> : <Navigate to="/login" />}
                />
                <Route
                  path="/history"
                  element={isAuthenticated ? <HistoryPage /> : <Navigate to="/login" />}
                />
                <Route
                  path="/reports"
                  element={isAuthenticated ? <ReportsPage /> : <Navigate to="/login" />}
                />
                <Route
                  path="/settings"
                  element={isAuthenticated ? <SettingsPage /> : <Navigate to="/login" />}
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