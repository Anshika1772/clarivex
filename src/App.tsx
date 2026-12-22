
import { useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
  useParams,
} from "react-router-dom";

import { Landing } from "@/pages/Landing";
import { Dashboard } from "@/pages/Dashboard";
import { NewInvestigation } from "@/pages/NewInvestigation";
import { InvestigationResults } from "@/pages/InvestigationResults";
import { ClarifyAnswers } from "@/pages/ClarifyAnswers";
import { VerifiedBrief } from "@/pages/VerifiedBrief";

const ReanalysisRedirect = () => {
  const { id } = useParams();

  return <Navigate to={`/investigations/${id}/results`} replace />;
};

const RevealOnRoute = () => {
  const location = useLocation();

  useEffect(() => {
    let observer: IntersectionObserver | null = null;
    let fallbackTimer = 0;

    const timeout = window.setTimeout(() => {
      const elements = Array.from(
        document.querySelectorAll<HTMLElement>("[data-reveal]")
      );

      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer?.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12 }
      );

      elements.forEach((element) => observer?.observe(element));

      fallbackTimer = window.setTimeout(() => {
        elements.forEach((element) =>
          element.classList.add("is-visible")
        );
        observer?.disconnect();
      }, 1200);
    }, 50);

    return () => {
      window.clearTimeout(timeout);
      window.clearTimeout(fallbackTimer);
      observer?.disconnect();
    };
  }, [location.pathname]);

  return null;
};

export default function App() {
  return (
    <BrowserRouter>
      <RevealOnRoute />

      <Routes>
        <Route path="/" element={<Landing />} />

        <Route path="/dashboard" element={<Dashboard />} />

        <Route
          path="/investigations/new"
          element={<NewInvestigation />}
        />

        <Route
          path="/investigations/:id/results"
          element={<InvestigationResults />}
        />

        <Route
          path="/investigations/:id/clarify"
          element={<ClarifyAnswers />}
        />

        <Route
          path="/investigations/:id/brief"
          element={<VerifiedBrief />}
        />

        <Route
          path="/investigations/:id/reanalysis"
          element={<ReanalysisRedirect />}
        />

        <Route
          path="*"
          element={<Navigate to="/" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}
