import { Link, useLocation, useNavigate } from "react-router-dom";
import { Leaf, LayoutDashboard, Sprout, Shield, TrendingUp, Droplets, Camera, Coins, Bell, Settings, LogOut, ChevronLeft, ChevronRight, FileText, ShoppingCart, NotebookPen } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

const navItems = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
  { icon: Sprout, label: "Current Crop", href: "/dashboard/current-crop" },
  { icon: Sprout, label: "Crop Suitability", href: "/dashboard/crop-suitability" },
  { icon: Shield, label: "Risk Assessment", href: "/dashboard/risk-assessment" },
  { icon: TrendingUp, label: "Yield Prediction", href: "/dashboard/yield-prediction" },
  { icon: Droplets, label: "Resource Planning", href: "/dashboard/resource-planning" },
  { icon: Camera, label: "Disease Detection", href: "/dashboard/disease-detection" },
  { icon: Coins, label: "Market Prices", href: "/dashboard/market-prices" },
  { icon: ShoppingCart, label: "Agro Inputs", href: "/dashboard/inputs" },
  { icon: NotebookPen, label: "Farm Journal", href: "/dashboard/journal" },
  { icon: FileText, label: "Summaries", href: "/dashboard/summary" },
  { icon: Bell, label: "Alerts", href: "/dashboard/alerts" },
  { icon: Settings, label: "Profile", href: "/dashboard/profile" },
];

const DashboardSidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const { toast } = useToast();

  const handleSignOut = () => {
    signOut();
    toast({ title: "Signed Out", description: "You have been signed out successfully." });
    navigate("/auth");
  };

  useEffect(() => {
    const onToggle = () => setMobileOpen((v) => !v);
    const onClose = () => setMobileOpen(false);
    window.addEventListener("agrocare:toggle-sidebar", onToggle);
    window.addEventListener("agrocare:close-sidebar", onClose);
    return () => {
      window.removeEventListener("agrocare:toggle-sidebar", onToggle);
      window.removeEventListener("agrocare:close-sidebar", onClose);
    };
  }, []);

  useEffect(() => {
    // Close mobile sidebar on route change
    setMobileOpen(false);
  }, [location.pathname]);

  return (
    <>
      {/* Mobile backdrop */}
      <button
        type="button"
        aria-label="Close menu"
        onClick={() => setMobileOpen(false)}
        className={cn(
          "fixed inset-0 z-40 bg-black/40 backdrop-blur-[1px] lg:hidden transition-opacity",
          mobileOpen ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      <aside
        className={cn(
          "fixed left-0 top-0 h-screen bg-sidebar flex flex-col border-r border-sidebar-border transition-all duration-300 z-50",
          // desktop width/collapse
          collapsed ? "lg:w-20" : "lg:w-64",
          // mobile slide-in
          "w-[82vw] max-w-[18rem] lg:max-w-none lg:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
          "lg:translate-x-0",
        )}
      >
      <div className="p-4 border-b border-sidebar-border">
        <Link to="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-sidebar-primary flex items-center justify-center flex-shrink-0"><Leaf className="w-6 h-6 text-sidebar-primary-foreground" /></div>
          {!collapsed && <div className="flex flex-col"><span className="font-display font-bold text-sidebar-foreground leading-tight">AGROCARE</span><span className="text-xs font-medium text-sidebar-primary">AI Platform</span></div>}
        </Link>
      </div>
      <nav className="flex-1 p-3 overflow-y-auto">
        <ul className="space-y-1">
          {navItems.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <li key={item.href}>
                <Link to={item.href} className={cn("flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200", isActive ? "bg-sidebar-accent text-sidebar-primary" : "text-sidebar-foreground/70 hover:text-sidebar-foreground hover:bg-sidebar-accent/50")}>
                  <item.icon className={cn("w-5 h-5 flex-shrink-0", isActive && "text-sidebar-primary")} />
                  {!collapsed && <span className="font-medium text-sm">{item.label}</span>}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
      <div className="p-3 border-t border-sidebar-border space-y-1">
        <button onClick={handleSignOut} className="flex items-center gap-3 px-3 py-3 rounded-xl text-sidebar-foreground/70 hover:text-destructive hover:bg-destructive/10 transition-all duration-200 w-full">
          <LogOut className="w-5 h-5 flex-shrink-0" />
          {!collapsed && <span className="font-medium text-sm">Sign Out</span>}
        </button>
      </div>
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-sidebar-accent text-sidebar-accent-foreground items-center justify-center shadow-lg hover:scale-110 transition-transform border border-sidebar-border hidden lg:flex"
      >
        {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
      </button>
    </aside>
    </>
  );
};

export default DashboardSidebar;
