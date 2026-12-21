import { Link } from "react-router-dom";
import {
  Clock,
  FileText,
  AlertTriangle,
  CheckCircle,
  Layout,
  Mail,
} from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/Card";
import { Footer } from "@/components/layout/Footer";
import { Navbar } from "@/components/layout/Navbar";
import { Sidebar } from "@/components/layout/Sidebar";
import type { Investigation, InvestigationStatus } from "@/types";

const DEMO_DATA: Investigation[] = [
  {
    id: "inv-101",
    projectName: "Acme Corp E-commerce Platform",
    clientRequest:
      "We need an online store where customers can browse products and pay. It should be fast.",
    inputType: "email",
    status: "completed",
    createdAt: "2026-12-15T09:00:00Z",
    updatedAt: "2026-12-16T14:30:00Z",
    pendingClarifications: 4,
    totalFindings: 22,
    riskCount: 3,
  },
  {
    id: "inv-102",
    projectName: "Meridian Internal Dashboard",
    clientRequest: "Build a dashboard for our team to track sales and leads.",
    inputType: "chat",
    status: "completed",
    createdAt: "2026-12-12T11:20:00Z",
    updatedAt: "2026-12-13T16:45:00Z",
    pendingClarifications: 2,
    totalFindings: 17,
    riskCount: 1,
  },
  {
    id: "inv-103",
    projectName: "Nova Mobile App MVP",
    clientRequest: "A mobile app for booking appointments, something simple.",
    inputType: "brief",
    status: "investigating",
    createdAt: "2026-12-18T08:00:00Z",
    updatedAt: "2026-12-18T10:15:00Z",
    pendingClarifications: 0,
    totalFindings: 0,
    riskCount: 0,
  },
];

const statusLabels: Record<InvestigationStatus, string> = {
  draft: "Draft",
  investigating: "Investigating",
  completed: "Completed",
  archived: "Archived",
};

const statusVariants: Record<InvestigationStatus, string> = {
  draft: "bg-slate-100 text-slate-700 border-slate-200",
  investigating: "bg-blue-50 text-blue-700 border-blue-100",
  completed: "bg-green-50 text-green-700 border-green-100",
  archived: "bg-slate-100 text-slate-500 border-slate-200",
};

const inputTypeLabels: Record<string, string> = {
  email: "Client email",
  chat: "Chat conversation",
  brief: "Rough brief",
  transcript: "Voice-note transcript",
};

const statusOrder: InvestigationStatus[] = [
  "draft",
  "investigating",
  "completed",
  "archived",
];

export const Dashboard = () => {
  const totalInvestigations = DEMO_DATA.length;
  const pendingClarifications = DEMO_DATA.reduce(
    (sum, inv) => sum + inv.pendingClarifications,
    0,
  );
  const totalFindings = DEMO_DATA.reduce((sum, inv) => sum + inv.totalFindings, 0);
  const totalRisks = DEMO_DATA.reduce((sum, inv) => sum + inv.riskCount, 0);

  const stats = [
    {
      title: "Investigations",
      value: totalInvestigations,
      change: "+2 this week",
      icon: FileText,
    },
    {
      title: "Pending clarifications",
      value: pendingClarifications,
      change: "Awaiting client input",
      icon: Clock,
    },
    {
      title: "Findings extracted",
      value: totalFindings,
      change: "Evidence-backed",
      icon: CheckCircle,
    },
    {
      title: "Risks identified",
      value: totalRisks,
      change: "Requires review",
      icon: AlertTriangle,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="flex flex-col lg:flex-row">
        <Sidebar />
        <main className="flex-1">
          <div className="container-page py-8">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-10">
              <div>
                <h1 className="text-3xl font-bold text-slate-900 mb-1">Dashboard</h1>
                <p className="text-sm text-slate-500">
                  Overview of your investigations
                </p>
              </div>
              <div className="flex items-center gap-3 w-full lg:w-auto justify-end lg:justify-start">
                <Link to="/investigations/new">
                  <Button>New Investigation</Button>
                </Link>
              </div>
            </div>

            {/* Summary cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10">
              {stats.map((stat) => {
                const Icon = stat.icon;
                return (
                  <Card key={stat.title} className="p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-slate-500">{stat.title}</p>
                        <p className="text-2xl font-bold text-slate-900">
                          {stat.value}
                        </p>
                        <p className="text-xs text-slate-400 mt-1">
                          {stat.change}
                        </p>
                      </div>
                      <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                        <Icon className="w-5 h-5" />
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>

            {/* Recent investigations */}
            <div className="grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <Card className="overflow-hidden">
                  <CardHeader className="flex flex-row items-center justify-between pb-4">
                    <CardTitle>Recent investigations</CardTitle>
                    <Link to="/dashboard" className="text-xs font-medium text-blue-600 hover:underline">
                      View all
                    </Link>
                  </CardHeader>
                  <CardContent className="p-0 pt-0">
                    {DEMO_DATA.length === 0 ? (
                      <div className="p-8 text-center">
                        <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mx-auto mb-4">
                          <FileText className="w-6 h-6" />
                        </div>
                        <h3 className="font-semibold text-slate-900 mb-2">
                          No investigations yet
                        </h3>
                        <p className="text-sm text-slate-500 mb-6">
                          Start your first investigation to see results here.
                        </p>
                        <Button asChild>
                          <Link to="/investigations/new">
                            Start Investigation
                          </Link>
                        </Button>
                      </div>
                    ) : (
                      <div className="border-t border-slate-100">
                        {DEMO_DATA.map((inv) => (
                          <div
                            key={inv.id}
                            className="flex items-center justify-between py-4 border-b border-slate-100 last:border-b-0"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-slate-100 flex items-center justify-center text-slate-500">
                                <Mail className="w-5 h-5" />
                              </div>
                              <div>
                                <Link
                                  to={`/investigations/${inv.id}/results`}
                                  className="font-medium text-slate-900 hover:text-blue-600 transition-colors"
                                >
                                  {inv.projectName}
                                </Link>
                                <p className="text-xs text-slate-500">
                                  {inputTypeLabels[inv.inputType]} &middot;{" "}
                                  {new Date(inv.updatedAt).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge
                                variant="outline"
                                className={statusVariants[inv.status]}
                              >
                                {statusLabels[inv.status]}
                              </Badge>
                              <Badge
                                variant="secondary"
                                className="ml-2 hidden sm:inline-flex"
                              >
                                {inv.pendingClarifications} open
                              </Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                  <CardFooter>
                    <p className="text-xs text-slate-400">
                      Demo data — no real investigations have been created yet.
                    </p>
                  </CardFooter>
                </Card>
              </div>

              <div className="lg:col-span-1">
                <Card className="p-6">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Layout className="w-4 h-4" /> Project status
                    </CardTitle>
                    <CardDescription className="text-xs text-slate-500">
                      Current distribution of investigations
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-5">
                      {statusOrder.map((status) => {
                        const count = DEMO_DATA.filter(
                          (i) => i.status === status,
                        ).length;
                        return (
                          <div
                            key={status}
                            className="flex items-center justify-between text-sm"
                          >
                            <span className="text-slate-600">
                              {statusLabels[status]}
                            </span>
                            <div className="flex items-center gap-2">
                              <Badge
                                variant="outline"
                                className={statusVariants[status]}
                              >
                                {statusLabels[status]}
                              </Badge>
                              <span className="font-medium text-slate-900">
                                {count}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </main>
      </div>

      <Footer />
    </div>
  );
};
