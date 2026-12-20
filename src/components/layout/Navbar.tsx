import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, FileText } from "lucide-react";
import { Button } from "@/components/ui/Button";

const navigation = [
  { name: "Dashboard", href: "/", icon: LayoutDashboard },
  { name: "New Investigation", href: "/investigations/new", icon: FileText },
];

export function Navbar() {
  const location = useLocation();

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 backdrop-blur supports-[backdrop-blur]:bg-white/80">
      <div className="container-page flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2">
          <span className="text-blue-600 font-bold tracking-tight">CLARIVEX</span>
        </Link>

        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-slate-600">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.href;
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center gap-2 px-3 py-2 rounded-md transition-colors ${
                  active
                    ? "bg-blue-50 text-blue-600 shadow-sm"
                    : "hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.name}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <Button asChild variant="secondary" size="sm">
            <Link to="/investigations/new" className="flex items-center gap-1.5">
              <FileText className="w-4 h-4" />
              Start Investigation
            </Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
