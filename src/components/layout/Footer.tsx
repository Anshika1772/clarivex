import { Link } from "react-router-dom";
import { Separator } from "@/components/ui/Label";

export const Footer = () => (
  <footer className="border-t border-slate-200 bg-white">
    <div className="container-page py-10 md:py-12">
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 md:gap-12 mb-8 md:mb-10">
        <div className="col-span-full md:col-span-2">
          <h3 className="text-sm font-semibold text-slate-900 mb-3">About CLARIVEX</h3>
          <p className="text-sm text-slate-600 leading-relaxed max-w-xs">
            CLARIVEX transforms vague client project requests into clear,
            structured, evidence-backed project briefs before development begins.
          </p>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-900 mb-3">Product</h3>
          <ul className="space-y-2 text-sm text-slate-600">
            <li>
              <Link to="/" className="hover:text-blue-600 transition-colors">
                Investigations
              </Link>
            </li>
            <li>
              <Link to="/" className="hover:text-blue-600 transition-colors">
                Clarification questions
              </Link>
            </li>
            <li>
              <Link to="/" className="hover:text-blue-600 transition-colors">
                Risk register
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="text-sm font-semibold text-slate-900 mb-3">Platform</h3>
          <ul className="space-y-2 text-sm text-slate-600">
            <li>
              <Link to="/" className="hover:text-blue-600 transition-colors">
                Requirement Analyst
              </Link>
            </li>
            <li>
              <Link to="/" className="hover:text-blue-600 transition-colors">
                Intent Detective
              </Link>
            </li>
            <li>
              <Link to="/" className="hover:text-blue-600 transition-colors">
                Risk Analyst
              </Link>
            </li>
            <li>
              <Link to="/" className="hover:text-blue-600 transition-colors">
                Clarification Agent
              </Link>
            </li>
            <li>
              <Link to="/" className="hover:text-blue-600 transition-colors">
                Missing Decisions Agent
              </Link>
            </li>
            <li>
              <Link to="/" className="hover:text-blue-600 transition-colors">
                Validation Agent
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <Separator />
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-3 pt-2 text-xs text-slate-500">
        <p>CLARIVEX &mdash; Agentic AI pre-development investigation platform.</p>
        <p className="md:text-right md:whitespace-nowrap">Demo data only. No AI analysis is performed in this milestone.</p>
      </div>
    </div>
  </footer>
);
