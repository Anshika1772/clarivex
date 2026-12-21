import {
  ArrowRight,
  Zap,
  ShieldCheck,
  Users,
  SearchCheck,
  FileCheck2,
  MessageCircleQuestion,
  PlugZap,
  Eye,
  TriangleAlert,
  CircleHelp,
  BadgeCheck,
  Puzzle,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Card, CardDescription, CardTitle } from "@/components/ui/Card";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { VantaHalo } from "@/components/ui/VantaHalo";

const howItWorks = [
  {
    step: 1,
    title: "Submit the client request",
    description: "Paste the raw client brief, email, or chat conversation into a new investigation.",
  },
  {
    step: 2,
    title: "Specialist agents investigate",
    description: "Six agents extract requirements, detect ambiguity, surface risks and decisions, and validate evidence.",
  },
  {
    step: 3,
    title: "Review the findings",
    description: "See confirmed requirements, unclear gaps, missing items, and the risk register — each tied to the client's own words.",
  },
  {
    step: 4,
    title: "Send clarification questions",
    description: "Ask the client the prioritised questions that matter, then build the brief on clarity, not assumptions.",
  },
];

const agents = [
  {
    name: "Requirement Analyst",
    role: "Extracts explicitly stated requirements from the client's words.",
    icon: SearchCheck,
  },
  {
    name: "Intent Detective",
    role: "Identifies the underlying business objective and flags ambiguity.",
    icon: Eye,
  },
  {
    name: "Risk Analyst",
    role: "Surfaces missing information, dependencies, and project risks.",
    icon: TriangleAlert,
  },
  {
    name: "Clarification Agent",
    role: "Generates prioritised questions the client must answer.",
    icon: CircleHelp,
  },
  {
    name: "Missing Decisions Agent",
    role: "Surfaces decisions and requirements that the client or brief has not yet addressed.",
    icon: Puzzle,
  },
  {
    name: "Validation Agent",
    role: "Checks evidence and blocks unsupported assumptions.",
    icon: BadgeCheck,
  },
];

const features = [
  {
    title: "Evidence-backed findings",
    description: "Every extracted requirement is linked to the exact phrase the client used.",
    icon: SearchCheck,
  },
  {
    title: "Risk register",
    description: "Prioritised risks with likelihood and impact before a single line of code is written.",
    icon: FileCheck2,
  },
  {
    title: "Clarification questions",
    description: "Prioritised questions to send the client, so nothing important is left to assume.",
    icon: MessageCircleQuestion,
  },
  {
    title: "Input flexibility",
    description: "Accept client emails, chat conversations, rough briefs, or voice-note transcripts.",
    icon: PlugZap,
  },
];

export const Landing = () => (
  <div className="min-h-screen bg-white text-slate-900">
    <Navbar />

    <section className="relative min-h-[700px] flex items-center justify-center overflow-hidden bg-[#0b1020]">
      <div className="absolute inset-0 z-0">
        <VantaHalo
          className="w-full h-full"
          backgroundColor={0x0b1020}
          baseColor={0x863bff}
          size={1.5}
          amplitudeFactor={1.5}
          xOffset={0}
          yOffset={0}
          mouseControls={true}
          touchControls={true}
          gyroControls={false}
          minHeight={700}
        />
      </div>

      <div className="hero-glass-accent relative z-10 mx-4 max-w-4xl rounded-2xl px-5 py-8 sm:px-10 sm:py-10 text-center">
        <div className="hero-logo animate-fade-in-scale mx-auto mb-6">
          <img
            src="/logo.png"
            alt="CLARIVEX"
            className="h-28 w-28 sm:h-32 sm:w-32 md:h-36 md:w-36 object-contain"
          />
        </div>
        <h1 className="text-balance text-4xl md:text-6xl font-bold text-white tracking-tight leading-tight mb-6">
          Don't build on assumptions.<br />
          <span className="text-blue-400">Build on clarity.</span>
        </h1>

        <p className="text-lg md:text-xl text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed">
          CLARIVEX transforms vague client project requests into clear, structured,
          evidence-backed project briefs before development begins. It investigates what the
          client stated, what is unclear, what is missing, and what risks could affect the project.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button asChild size="lg" className="w-full sm:w-auto">
            <Link to="/investigations/new" className="flex items-center gap-2">
              Start Investigation <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
          <Button variant="secondary" size="lg" asChild className="w-full sm:w-auto">
            <Link to="#" className="flex items-center gap-2">
              See how it works
            </Link>
          </Button>
        </div>
      </div>
    </section>

    <section className="section border-y border-slate-100 accent-section px-4" data-reveal>
      <div className="container-page">
        <div className="section-header content-reveal">
          <h2 className="section-title">The problem</h2>
          <p className="section-subtitle">
            Most AI tools generate exactly what users ask for. The problem is that clients rarely
            ask for everything they need — and the cost of discovering that mid-build is high.
          </p>
        </div>
        <div className="grid md:grid-cols-3 gap-5 md:gap-6">
          <div className="card p-6 md:p-7 card-reveal">
            <div className="w-10 h-10 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600 mb-4">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-slate-900 mb-2">Vague briefs</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              "I need an online store, fast." — actionable? No.
            </p>
          </div>
          <div className="card p-6 md:p-7 card-reveal" style={{ animationDelay: "70ms" }}>
            <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center text-red-600 mb-4">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-slate-900 mb-2">Hidden risks</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Dependencies and compliance gaps surface too late.
            </p>
          </div>
          <div className="card p-6 md:p-7 card-reveal" style={{ animationDelay: "140ms" }}>
            <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 mb-4">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="font-semibold text-slate-900 mb-2">Rework loops</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Assumptions become features, then become bugs.
            </p>
          </div>
        </div>
      </div>
    </section>

    <section className="section px-4" data-reveal>
      <div className="container-page">
        <div className="section-header content-reveal">
          <h2 className="section-title">How it works</h2>
          <p className="section-subtitle">
            Four steps from a vague request to a human-approved brief.
          </p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
          {howItWorks.map((step) => (
            <div key={step.step} className="flex flex-col items-start gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
                  <span className="font-bold text-sm">{step.step}</span>
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900">{step.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed mt-1">
                    {step.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>

    <section className="section border-y border-slate-100 accent-section px-4" data-reveal>
      <div className="container-page">
        <div className="section-header content-reveal">
          <h2 className="section-title">Six specialist agents</h2>
          <p className="section-subtitle">
            Each agent owns one part of the investigation. Nothing is assumed without evidence.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {agents.map((agent, index) => {
            const Icon = agent.icon;
            return (
              <Card
                key={agent.name}
                className="card-reveal h-full p-6 hover:-translate-y-0.5 hover:shadow-md"
                style={{ animationDelay: `${index * 55}ms` }}
              >
                <div className="w-11 h-11 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center mb-5">
                  <Icon className="w-5 h-5" />
                </div>
                <CardTitle className="mb-2">{agent.name}</CardTitle>
                <CardDescription className="leading-relaxed">{agent.role}</CardDescription>
              </Card>
            );
          })}
        </div>
      </div>
    </section>

    <section className="section px-4" data-reveal>
      <div className="container-page">
        <div className="section-header content-reveal">
          <h2 className="section-title">Key features</h2>
          <p className="section-subtitle">
            Everything you need to turn a rough request into a defensible project brief.
          </p>
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <Card
                key={feature.title}
                className="card-reveal h-full p-6 hover:-translate-y-0.5 hover:shadow-md"
                style={{ animationDelay: `${index * 55}ms` }}
              >
                <div className="w-11 h-11 rounded-lg bg-cyan-50 text-cyan-700 flex items-center justify-center mb-5">
                  <Icon className="w-5 h-5" />
                </div>
                <CardTitle className="mb-2">{feature.title}</CardTitle>
                <CardDescription className="leading-relaxed">{feature.description}</CardDescription>
              </Card>
            );
          })}
        </div>
        <div className="mt-12 text-center">
          <Button asChild size="lg" className="w-full sm:w-auto">
            <Link to="/investigations/new" className="flex items-center gap-2">
              Start your first investigation <ArrowRight className="w-4 h-4" />
            </Link>
          </Button>
        </div>
      </div>
    </section>

    <Footer />
  </div>
);
