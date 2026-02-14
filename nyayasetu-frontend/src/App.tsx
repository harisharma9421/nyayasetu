import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import Dashboard from "./pages/Dashboard";
import CivicIssuePage from "./pages/CivicIssuePage";
import LawSimplifierPage from "./pages/LawSimplifierPage";
import AuthorityMappingPage from "./pages/AuthorityMappingPage";
import PreComplaintPage from "./pages/PreComplaintPage";
import CaseTimelinePage from "./pages/CaseTimelinePage";
import WhatIfPage from "./pages/WhatIfPage";
import EvidenceChecklistPage from "./pages/EvidenceChecklistPage";
import CivicQuizPage from "./pages/CivicQuizPage";
import RightsDutiesPage from "./pages/RightsDutiesPage";
import AnonymousModePage from "./pages/AnonymousModePage";
import AboutPage from "./pages/AboutPage";
import DisclaimerPage from "./pages/DisclaimerPage";
import LoginPage from "./pages/LoginPage";
import SignupPage from "./pages/SignupPage";
import NotFound from "./pages/NotFound";
import LegalChatPage from "./pages/LegalChatPage";
import CaseDetailsPage from "./pages/CaseDetailsPage";
import AdminDashboardPage from "./pages/AdminDashboardPage";
import AdminAccessPage from "./pages/AdminAccessPage";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/civic-issue" element={<CivicIssuePage />} />
          <Route path="/laws" element={<LawSimplifierPage />} />
          <Route path="/authority" element={<AuthorityMappingPage />} />
          <Route path="/pre-complaint" element={<PreComplaintPage />} />
          <Route path="/case-timeline" element={<CaseTimelinePage />} />
          <Route path="/what-if" element={<WhatIfPage />} />
          <Route path="/evidence" element={<EvidenceChecklistPage />} />
          <Route path="/quiz" element={<CivicQuizPage />} />
          <Route path="/chat" element={<LegalChatPage />} />
          <Route path="/cases/:id" element={<CaseDetailsPage />} />
          <Route path="/admin" element={<AdminDashboardPage />} />
          <Route path="/admin-access" element={<AdminAccessPage />} />
          <Route path="/rights-duties" element={<RightsDutiesPage />} />
          <Route path="/anonymous" element={<AnonymousModePage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/disclaimer" element={<DisclaimerPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
