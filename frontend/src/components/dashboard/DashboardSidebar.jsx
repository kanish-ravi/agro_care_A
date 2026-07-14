import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  Leaf,
  LayoutDashboard,
  Sprout,
  Shield,
  TrendingUp,
  Droplets,
  Camera,
  Coins,
  Bell,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  FileText,
  ShoppingCart,
  NotebookPen,
  User,
} from "lucide-react";
import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

const navSections = [
  {
    title: "Overview",
    items: [
      { icon: LayoutDashboard, label: "Dashboard", href: "/dashboard" },
      { icon: Bell, label: "Alerts", href: "/dashboard/alerts" },
    ],
  },
  {
    title: "Crop Planning",
    items: [
      { icon: Sprout, label: "Current Crops", href: "/dashboard/current-crop" },
      { icon: Sprout, label: "Crop Planner", href: "/dashboard/crop-suitability" },
      { icon: Camera, label: "Disease Detection", href: "/dashboard/disease-detection" },
    ],
  },
  {
    title: "Analytics",
    items: [
      { icon: Coins, label: "Market Analysis", href: "/dashboard/market-prices" },
      { icon: TrendingUp, label: "Yield Prediction", href: "/dashboard/yield-prediction" },
      { icon: Shield, label: "Risk Assessment", href: "/dashboard/risk-assessment" },
      { icon: Droplets, label: "Resources", href: "/dashboard/resource-planning" },
    ],
  },
  {
    title: "Operations",
    items: [
      { icon: ShoppingCart, label: "Agro Inputs", href: "/dashboard/inputs" },
      { icon: NotebookPen, label: "Farm Journal", href: "/dashboard/journal" },
      { icon: FileText, label: "Reports", href: "/dashboard/summary" },
    ],
  },
  {
    title: "Account",
    items: [
      { icon: User, label: "Profile", href: "/dashboard/profile" },
      { icon: Settings, label: "Settings", href: "/dashboard/settings" },
    ],
  },
];

const DashboardSidebar = () => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut, user } = useAuth();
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
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onCollapse = (e) => {
      if (typeof e.detail?.collapsed === "boolean") {
        setCollapsed(e.detail.collapsed);
      }
    };
    window.addEventListener("agrocare:sidebar-collapse", onCollapse);
    return () => window.removeEventListener("agrocare:sidebar-collapse", onCollapse);
  }, []);

  useEffect(() => {
    window.dispatchEvent(
      new CustomEvent("agrocare:sidebar-width", {
        detail: { collapsed },
      }),
    );
  }, [collapsed]);

  const isActive = (href) => {
    if (href === "/dashboard") return location.pathname === "/dashboard";
    return location.pathname.startsWith(href);
  };

  return (
    <>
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
          collapsed ? "lg:w-[4.5rem]" : "lg:w-64",
          "w-[82vw] max-w-[18rem] lg:max-w-none",
          mobileOpen ? "translate-x-0" : "-translate-x-full",
          "lg:translate-x-0",
        )}
      >
        <div className="p-4 border-b border-sidebar-border">
          <Link to="/" className="flex items-center gap-3 group">
            <div className="w-10 h-10 rounded-xl bg-[#16A34A] flex items-center justify-center flex-shrink-0 shadow-green group-hover:scale-105 transition-transform">
              <Leaf className="w-5 h-5 text-white" />
            </div>
            <AnimatePresence>
              {!collapsed && (
                <motion.div
                  initial={{ opacity: 0, x: -6 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -6 }}
                  className="flex flex-col min-w-0"
                >
                  <span className="font-display font-bold text-sidebar-foreground leading-tight truncate">
                    AgroCare
                  </span>
                  <span className="text-[11px] font-semibold text-[#F59E0B]">AI Platform</span>
                </motion.div>
              )}
            </AnimatePresence>
          </Link>
        </div>

        <nav className="flex-1 p-3 overflow-y-auto space-y-5 agrocare-sidebar-scroll">
          {navSections.map((section) => (
            <div key={section.title}>
              {!collapsed && (
                <p className="px-3 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-sidebar-foreground/40">
                  {section.title}
                </p>
              )}
              <ul className="space-y-0.5">
                {section.items.map((item) => {
                  const active = isActive(item.href);
                  return (
                    <li key={item.href + item.label}>
                      <Link
                        to={item.href}
                        title={collapsed ? item.label : undefined}
                        aria-label={item.label}
                        className={cn(
                          "flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 group",
                          active
                            ? "bg-sidebar-accent text-[#22C55E] shadow-sm"
                            : "text-sidebar-foreground/65 hover:text-sidebar-foreground hover:bg-sidebar-accent/60",
                        )}
                      >
                        <item.icon
                          className={cn(
                            "w-5 h-5 flex-shrink-0 transition-transform duration-200 group-hover:scale-110",
                            active && "text-[#22C55E]",
                          )}
                        />
                        {!collapsed && (
                          <span className="font-medium text-sm truncate">{item.label}</span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="p-3 border-t border-sidebar-border space-y-2">
          {!collapsed && user && (
            <div className="px-3 py-2 rounded-xl bg-sidebar-accent/50 mb-1">
              <p className="text-xs text-sidebar-foreground/50">Signed in as</p>
              <p className="text-sm font-medium text-sidebar-foreground truncate">
                {user.displayName || user.username}
              </p>
            </div>
          )}
          <button
            onClick={handleSignOut}
            className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sidebar-foreground/70 hover:text-destructive hover:bg-destructive/10 transition-all duration-200 w-full"
            aria-label="Sign out"
          >
            <LogOut className="w-5 h-5 flex-shrink-0" />
            {!collapsed && <span className="font-medium text-sm">Sign Out</span>}
          </button>
        </div>

        <button
          onClick={() => setCollapsed(!collapsed)}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="absolute -right-3 top-20 w-6 h-6 rounded-full bg-[#14532D] text-[#F59E0B] items-center justify-center shadow-md hover:scale-110 transition-transform border border-[#22C55E]/50 hidden lg:flex"
        >
          {collapsed ? <ChevronRight className="w-3.5 h-3.5" /> : <ChevronLeft className="w-3.5 h-3.5" />}
        </button>
      </aside>
    </>
  );
};

export default DashboardSidebar;
