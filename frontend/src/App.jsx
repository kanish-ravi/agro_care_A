import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "@/contexts/AuthContext";
import { ThemeProvider } from "@/contexts/ThemeContext";
import ProtectedRoute from "@/components/ProtectedRoute";
import Chatbot from "@/components/Chatbot";
import ErrorBoundary from "@/components/ErrorBoundary";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import CropSuitability from "./pages/CropSuitability";
import RiskAssessment from "./pages/RiskAssessment";
import YieldPrediction from "./pages/YieldPrediction";
import ResourcePlanning from "./pages/ResourcePlanning";
import DiseaseDetection from "./pages/DiseaseDetection";
import MarketPrices from "./pages/MarketPrices";
import Alerts from "./pages/Alerts";
import CurrentCrop from "./pages/CurrentCrop";
import Profile from "./pages/Profile";
import Summary from "./pages/Summary";
import Settings from "./pages/Settings";
import AgroInputs from "./pages/AgroInputs";
import FarmJournal from "./pages/FarmJournal";
import DashboardLayout from "./layouts/DashboardLayout";
import NotFound from "./pages/NotFound";


const queryClient = new QueryClient();

const App = () => (
  <div className="app-scale-root">
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <AuthProvider>
            <TooltipProvider>
              <Toaster />
              <Sonner />
              <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                <Routes>
                  <Route path="/" element={<Index />} />
                  <Route path="/auth" element={<Auth />} />
                  <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
                    <Route path="/dashboard" element={<Dashboard />} />
                    <Route path="/dashboard/current-crop" element={<CurrentCrop />} />
                    <Route path="/dashboard/crop-suitability" element={<CropSuitability />} />
                    <Route path="/dashboard/risk-assessment" element={<RiskAssessment />} />
                    <Route path="/dashboard/yield-prediction" element={<YieldPrediction />} />
                    <Route path="/dashboard/resource-planning" element={<ResourcePlanning />} />
                    <Route path="/dashboard/disease-detection" element={<DiseaseDetection />} />
                    <Route path="/dashboard/market-prices" element={<MarketPrices />} />
                    <Route path="/dashboard/inputs" element={<AgroInputs />} />
                    <Route path="/dashboard/journal" element={<FarmJournal />} />
                    <Route path="/dashboard/alerts" element={<Alerts />} />
                    <Route path="/dashboard/profile" element={<Profile />} />
                    <Route path="/dashboard/settings" element={<Settings />} />
                    <Route path="/dashboard/summary" element={<Summary />} />
                  </Route>
                  <Route path="*" element={<NotFound />} />
                </Routes>
                <Chatbot />
              </BrowserRouter>
            </TooltipProvider>
          </AuthProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  </div>
);

export default App;
