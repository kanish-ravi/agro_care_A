import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Bell,
  Cloud,
  Bug,
  Droplets,
  AlertTriangle,
  CheckCircle,
} from "lucide-react";
import { apiGet, apiPost } from "@/lib/api";

const Alerts = () => {
  const [alerts, setAlerts] = useState([]);
  const [activeTab, setActiveTab] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAlerts();
  }, []);

  const loadAlerts = async () => {
    try {
      const data = await apiGet("/api/notifications");
      setAlerts(data.notifications || []);
    } catch (e) {
      console.error("Load alerts error", e);
    } finally {
      setLoading(false);
    }
  };

  const getAlertIcon = (type) => {
    switch (type) {
      case "weather":
        return Cloud;
      case "disease":
        return Bug;
      case "resource":
        return Droplets;
      case "market":
        return Droplets;
      default:
        return Bell;
    }
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case "critical":
        return "bg-destructive/10 border-destructive/30 text-destructive";
      case "warning":
        return "bg-warning/10 border-warning/30 text-warning";
      default:
        return "bg-info/10 border-info/30 text-info";
    }
  };

  const dismissAlert = async (alert, index) => {
    if (!alert?.id) {
      setAlerts((prev) => prev.filter((_, i) => i !== index));
      return;
    }
    try {
      await apiPost(`/api/notifications/${alert.id}/dismiss`, {});
      setAlerts((prev) => prev.filter((a) => a.id !== alert.id));
      window.dispatchEvent(new CustomEvent("agrocare:notifications-updated"));
    } catch (e) {
      console.error("Dismiss alert error", e);
    }
  };

  const markAsRead = async (alert) => {
    if (!alert?.id) return;
    try {
      await apiPost(`/api/notifications/${alert.id}/read`, {});
      setAlerts((prev) => prev.map((a) => (a.id === alert.id ? { ...a, read: true } : a)));
      window.dispatchEvent(new CustomEvent("agrocare:notifications-updated"));
    } catch (e) {
      console.error("Mark as read error", e);
    }
  };

  const filteredAlerts =
    activeTab === "all"
      ? alerts
      : activeTab === "unread"
      ? alerts.filter((a) => !a.read)
      : alerts.filter((a) => a.type === activeTab);

  const unreadCount = alerts.filter((a) => !a.read).length;

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <DashboardHeader title="Smart Alerts" subtitle="Stay informed with notifications" />
        <div className="flex items-center justify-center p-8 min-h-[60vh]">
          <div className="flex flex-col items-center gap-4">
            <div className="relative w-24 h-24">
              <div className="absolute inset-0 rounded-full border-4 border-emerald-200 border-t-emerald-600 animate-spin" />
              <div className="absolute inset-3 rounded-full bg-gradient-to-br from-emerald-50 to-green-100 flex items-center justify-center">
                <Bell className="w-6 h-6 text-emerald-700" />
              </div>
            </div>
            <p className="text-sm font-medium text-emerald-800">Fetching Alerts…</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader
        title="Smart Alerts"
        subtitle="Stay informed with weather, disease, and farm notifications"
      />

      <div className="p-4 lg:p-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between flex-wrap gap-4">
                <CardTitle className="flex items-center gap-2">
                  <Bell className="w-5 h-5 text-primary" />
                  Notifications
                  {unreadCount > 0 && (
                    <span className="ml-2 px-2 py-0.5 text-xs font-medium bg-destructive text-destructive-foreground rounded-full">
                      {unreadCount} new
                    </span>
                  )}
                </CardTitle>
                <Button variant="outline" size="sm" onClick={loadAlerts}>
                  Refresh
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="mb-6 flex-wrap">
                  <TabsTrigger value="all">All</TabsTrigger>
                  <TabsTrigger value="unread">Unread</TabsTrigger>
                  <TabsTrigger value="weather">Weather</TabsTrigger>
                  <TabsTrigger value="disease">Disease</TabsTrigger>
                  <TabsTrigger value="resource">Resource</TabsTrigger>
                </TabsList>

                <TabsContent value={activeTab} className="space-y-3">
                  {filteredAlerts.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mx-auto mb-4">
                        <CheckCircle className="w-8 h-8 text-muted-foreground" />
                      </div>
                      <h3 className="text-lg font-medium text-foreground mb-2">
                        All caught up!
                      </h3>
                      <p className="text-muted-foreground">
                        No alerts in this category.
                      </p>
                    </div>
                  ) : (
                    filteredAlerts.map((alert, index) => {
                      const Icon = getAlertIcon(alert.type);
                      return (
                        <motion.div
                          key={alert.id || index}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3, delay: index * 0.05 }}
                          className={`p-4 rounded-xl border ${
                            !alert.read
                              ? "bg-primary/5 border-primary/20"
                              : "bg-secondary/30 border-border"
                          }`}
                        >
                          <div className="flex items-start gap-4">
                            <div
                              className={`w-10 h-10 rounded-xl flex items-center justify-center ${getSeverityColor(
                                alert.severity
                              )}`}
                            >
                              <Icon className="w-5 h-5" />
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="font-semibold text-foreground">
                                  {alert.title}
                                </h4>
                                {!alert.read && (
                                  <span className="w-2 h-2 rounded-full bg-primary" />
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground mb-2">
                                {alert.message}
                              </p>
                              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                <span>{new Date(alert.time).toLocaleString()}</span>
                              </div>

                              <div className="mt-3 flex flex-wrap gap-2 ">
                                <Button
                                  className="bg-red-500 hover:bg-amber-500 text-white"
                                  variant="outline"
                                  size="sm"
                                  onClick={() => dismissAlert(alert, index)}
                                >
                                  Cancel
                                </Button>
                                <Button
                                  size="sm"
                                  className="bg-primary hover:bg-primary/90"
                                  onClick={() => markAsRead(alert)}
                                  disabled={!!alert.read}
                                >
                                  <CheckCircle className="w-4 h-4 mr-1 -ml-1" />
                                  {alert.read ? "Read" : "Mark as Read"}
                                </Button>
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      );
                    })
                  )}
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
};

export default Alerts;
