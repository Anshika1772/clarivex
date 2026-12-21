import { BrowserRouter, Routes, Route, Navigate, useParams } from "react-router-dom";
import { Landing } from "@/pages/Landing";
import { Dashboard } from "@/pages/Dashboard";
import { NewInvestigation } from "@/pages/NewInvestigation";
import { InvestigationResults } from "@/pages/InvestigationResults";
import { ClarifyAnswers } from "@/pages/ClarifyAnswers";

const ReanalysisRedirect = () => {
  const { id } = useParams();
  return <Navigate to={`/investigations/${id}/results`} replace />;
};

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/investigations/new" element={<NewInvestigation />} />
        <Route
          path="/investigations/:id/results"
          element={<InvestigationResults />}
        />
        <Route
          path="/investigations/:id/clarify"
          element={<ClarifyAnswers />}
        />
        <Route path="/investigations/:id/reanalysis" element={<ReanalysisRedirect />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
