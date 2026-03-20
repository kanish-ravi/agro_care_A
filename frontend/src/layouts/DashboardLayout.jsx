import { Outlet } from "react-router-dom";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";

const DashboardLayout = () => {
  return (
    <div className="min-h-screen bg-background">
      <DashboardSidebar />
      <main className="ml-0 lg:ml-64 transition-all duration-300">
        <div className="agrocare-dashboard-zoom">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;
