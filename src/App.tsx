import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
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
import { TreatmentProvider } from "@/lib/treatmentStore";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <TreatmentProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Index />} />
            <Route path="/learn" element={<Learn />} />
            <Route path="/patient" element={<PatientFlow />} />
            <Route path="/pharmacist" element={<PharmacistFlow />} />
            <Route path="/doctor" element={<DoctorFlow />} />
            <Route path="/dashboard" element={<Dashboard />} />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TreatmentProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
