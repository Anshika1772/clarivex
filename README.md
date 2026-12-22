# CLARIVEX

CLARIVEX is an Agentic AI-powered pre-development investigation platform. Its purpose is to transform vague client project requests into clear, structured, evidence-backed, and human-approved project briefs.

**Tagline:** "Don't build on assumptions. Build on clarity."

**Core USP:** Most AI tools generate what users ask for. CLARIVEX identifies what users forgot to ask for.

## Tech Stack (Frontend)

- React.js 19
- TypeScript
- Vite
- Tailwind CSS
- React Router DOM
- Lucide React (icons)

## Project Structure

```
clarivex/
├── backend/                 # FastAPI backend (placeholder, see origin/dev)
├── frontend/.gitkeep        # Frontend directory marker
├── public/                  # Static assets
├── src/
│   ├── pages/               # Landing, Dashboard, NewInvestigation, InvestigationResults
│   ├── components/
│   │   ├── ui/              # Reusable UI primitives (Button, Card, Input, etc.)
│   │   ├── layout/          # Navbar, Sidebar, Footer
│   │   └── investigation/   # AgentStatusCard, FindingCard
│   ├── types/               # TypeScript type definitions
│   ├── utils/               # Utility helpers (cn)
│   ├── App.tsx              # Router configuration
│   ├── main.tsx             # Entry point
│   └── index.css            # Tailwind base styles
├── index.html
├── package.json
├── vite.config.ts
├── tailwind.config.js
├── tsconfig.json
└── .gitignore
```

## Routes

| Route | Page | Description |
|-------|------|-------------|
| `/` | Landing | Product landing page with hero, how-it-works, agents, features |
| `/dashboard` | Dashboard | Overview with summary cards and recent investigations |
| `/investigations/new` | New Investigation | Form to submit a client request for investigation |
| `/investigations/:id/results` | Investigation Results | Findings: confirmed, unclear, missing requirements, risks, evidence, questions |

## Implementation Status (Frontend Milestone 1)

- **Landing page** — branding, hero, problem statement, how-it-works, five agents, features, footer
- **Dashboard** — sidebar navigation, summary stats, recent investigations, project status distribution
- **New Investigation** — project name, client request, input type, optional context, form validation, submit
- **Investigation Results** — six finding sections (confirmed/unclear/missing requirements, risk register, evidence, clarification questions), agent findings strip
- **Reusable UI components** — Button, Card, Input, Textarea, Label, Badge, Separator
- **Investigation components** — AgentStatusCard, PriorityBadge, FindingCard
- **Layout components** — Navbar, Sidebar, Footer
- **TypeScript types** — Investigation, RequirementItem, RiskItem, EvidenceItem, ClarificationQuestion, AgentFinding, and more

**Note:** This milestone is frontend-only. All investigation findings are clearly labelled mock/demo data. No AI agents, backend APIs, authentication, or database integration are implemented yet. Backend and LangGraph agent integration is planned for the next milestone.

## Getting Started

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run typecheck and production build
npm run build

# Run linter
npm run lint

# Preview production build
npm run preview
```

## Git Workflow

- `main` — stable production branch (protected, no direct pushes)
- `dev` — integration branch (PRs target here)
- `feature/*` — individual feature branches (created from `dev`)

All feature work happens on `feature/` branches and PRs target `dev`, never `main`.
