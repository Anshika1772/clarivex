import { Link, useLocation } from "react-router-dom";
import { LayoutDashboard, FileText } from "lucide-react";

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "New Investigation", href: "/investigations/new", icon: FileText },
];

export const Sidebar = () => {
  const location = useLocation();

  return (
    <aside className="hidden lg:flex lg:w-64 xl:w-72 flex-col border-r border-slate-200/80 bg-white/92 backdrop-blur-md">
      <div className="p-6">
        <span className="text-blue-600 font-bold text-xl tracking-tight">CLARIVEX</span>
        <p className="text-xs text-slate-500 mt-1">
          Pre-development investigation platform
        </p>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {navigation.map((item) => {
          const Icon = item.icon;
          const active = location.pathname === item.href;
          return (
            <Link
              key={item.name}
              to={item.href}
              className={`flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-lg transition-colors ${
                active
                  ? "bg-blue-50 text-blue-600 shadow-sm"
                  : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-slate-200">
        <Link
          to="/investigations/new"
          className="flex w-full items-center gap-2 px-4 py-3 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
        >
          <FileText className="w-4 h-4" />
          Start Investigation
        </Link>
      </div>
    </aside>
  );
};
