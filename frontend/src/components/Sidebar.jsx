import { Home, TrendingUp, Activity, Settings, PieChart, History } from "lucide-react";
import { NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Dashboard", href: "/dashboard/NIFTY", icon: Home },
  { name: "Strategy", href: "/dashboard/NIFTY", icon: PieChart },
  { name: "P&L", href: "/dashboard/NIFTY", icon: TrendingUp },
  { name: "Historical", href: "/dashboard/NIFTY", icon: History },
  { name: "IV Analysis", href: "/dashboard/NIFTY", icon: Activity },
  { name: "Settings", href: "/settings", icon: Settings },
];

export const Sidebar = () => {
  return (
    <aside className="fixed left-0 top-0 h-screen w-16 bg-sidebar border-r border-sidebar-border flex flex-col items-center py-6 space-y-6 z-50">
      <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary text-primary-foreground font-bold text-lg shadow-lg">
        O
      </div>
      
      <nav className="flex-1 flex flex-col space-y-4">
        {navigation.map((item) => (
          <NavLink
            key={item.name}
            to={item.href}
            className={({ isActive }) =>
              cn(
                "flex items-center justify-center w-10 h-10 rounded-lg transition-all duration-200",
                isActive
                  ? "bg-sidebar-accent text-sidebar-primary shadow-[0_0_12px_rgba(56,232,198,0.3)]"
                  : "text-sidebar-foreground hover:bg-sidebar-accent/50 hover:shadow-[0_0_8px_rgba(56,232,198,0.15)]"
              )
            }
            title={item.name}
          >
            <item.icon className="w-5 h-5" />
          </NavLink>
        ))}
      </nav>
    </aside>
  );
};
