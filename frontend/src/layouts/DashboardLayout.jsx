import { useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { cn } from "@/lib/utils";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";

const DashboardLayout = () => {
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const onWidth = (e) => {
      if (typeof e.detail?.collapsed === "boolean") {
        setCollapsed(e.detail.collapsed);
      }
    };
    window.addEventListener("agrocare:sidebar-width", onWidth);
    return () => window.removeEventListener("agrocare:sidebar-width", onWidth);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <DashboardSidebar />
      <main
        className={cn(
          "min-h-screen transition-all duration-300",
          "ml-0",
          collapsed ? "lg:ml-[4.5rem]" : "lg:ml-64",
        )}
      >
        <Outlet />
      </main>
    </div>
  );
};

export default DashboardLayout;
