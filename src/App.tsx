import { QueryClientProvider, QueryClient } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import Index from "./pages/Index.tsx";
import NotFound from "./pages/NotFound.tsx";
import Learn from "./pages/Learn.tsx";
import PatientFlow from "./pages/PatientFlow.tsx";
import PharmacistFlow from "./pages/PharmacistFlow.tsx";
import DoctorFlow from "./pages/DoctorFlow.tsx";
import Dashboard from "./pages/Dashboard.tsx";
import Auth from "./pages/Auth.tsx";
import AdminReminders from "./pages/AdminReminders.tsx";
import Portal from "./pages/Portal.tsx";
import RequireAuth from "@/components/RequireAuth";
import { TreatmentProvider } from "@/lib/treatmentStore";
import { AuthProvider } from "@/lib/auth";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <TreatmentProvider>
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/learn" element={<Learn />} />
              <Route path="/auth" element={<Auth />} />
              <Route path="/patient" element={<PatientFlow />} />
              <Route
                path="/pharmacist"
                element={
                  <RequireAuth role="pharmacist">
                    <PharmacistFlow />
                  </RequireAuth>
                }
              />
              <Route
                path="/doctor"
                element={
                  <RequireAuth role="doctor">
                    <DoctorFlow />
                  </RequireAuth>
                }
              />
              <Route path="/dashboard" element={<Dashboard />} />
              <Route
                path="/admin/reminders"
                element={
                  <RequireAuth>
                    <AdminReminders />
                  </RequireAuth>
                }
              />
              <Route
                path="/portal"
                element={
                  <RequireAuth>
                    <Portal />
                  </RequireAuth>
                }
              />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TreatmentProvider>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
