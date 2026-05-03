import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/useAuth";
import ProtectedRoute from "@/components/ProtectedRoute";
import Dashboard from "./pages/Dashboard";
import EntryScreen from "./pages/EntryScreen";
import SummaryScreen from "./pages/SummaryScreen";
import ChartScreen from "./pages/ChartScreen";
import MessageScreen from "./pages/MessageScreen";
import AuthPage from "./pages/AuthPage";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import ProfileSettings from "./pages/ProfileSettings";
import InventoryScreen from "./pages/InventoryScreen";
import CreditScreen from "./pages/CreditScreen";
import ReceiptScreen from "./pages/ReceiptScreen";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Sonner position="top-center" />
      <BrowserRouter>
        <AuthProvider>
          <Routes>
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/entry" element={<ProtectedRoute><EntryScreen /></ProtectedRoute>} />
            <Route path="/summary" element={<ProtectedRoute><SummaryScreen /></ProtectedRoute>} />
            <Route path="/chart" element={<ProtectedRoute><ChartScreen /></ProtectedRoute>} />
            <Route path="/inventory" element={<ProtectedRoute><InventoryScreen /></ProtectedRoute>} />
            <Route path="/credit" element={<ProtectedRoute><CreditScreen /></ProtectedRoute>} />
            <Route path="/receipt" element={<ProtectedRoute><ReceiptScreen /></ProtectedRoute>} />
            <Route path="/messages" element={<ProtectedRoute><MessageScreen /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><ProfileSettings /></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
