import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import {
  Sprout,
  Shield,
  TrendingUp,
  Droplets,
  Camera,
  Coins,
  ArrowUpRight,
  Cloud,
  Thermometer,
  MapPin,
  Bell,
  Activity,
  Trash2,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { apiDelete, apiGet, apiPost } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import FarmCalendar from "./FarmCalendar";

const quickActions = [
  {
    title: "Current Crop",
    description: "Track your cultivation",
    icon: Sprout,
    href: "/dashboard/current-crop",
    color: "bg-green",
  },
  {
    title: "Crop Suitability",
    description: "Find best crops for your land",
    icon: Sprout,
    href: "/dashboard/crop-suitability",
    color: "bg-green",
  },
  {
    title: "Risk Assessment",
    description: "Check weather-based risks",
    icon: Shield,
    href: "/dashboard/risk-assessment",
    color: "bg-warning",
  },
  {
    title: "Disease Detection",
    description: "Upload leaf image for analysis",
    icon: Camera,
    href: "/dashboard/disease-detection",
    color: "bg-destructive",
  },
  {
    title: "Market Prices",
    description: "View current crop prices",
    icon: Coins,
    href: "/dashboard/market-prices",
    color: "bg-gold",
  },
];

const Dashboard = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [weather, setWeather] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [currentCrop, setCurrentCrop] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recommendations, setRecommendations] = useState([]);
  const [recoLoading, setRecoLoading] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Load weather
      try {
        const weatherData = await apiGet("/api/weather/today");
        setWeather(weatherData);
      } catch (e) {
        console.error("Weather error", e);
      }

      // Load notifications (only on login)
      try {
        const notifData = await apiGet("/api/notifications");
        setNotifications(notifData.notifications || []);
        
        // Show notifications as toasts
        notifData.notifications?.forEach((notif) => {
          toast({
            title: notif.title,
            description: notif.message,
            variant: notif.severity === "critical" ? "destructive" : "default",
          });
        });
      } catch (e) {
        console.error("Notifications error", e);
      }

      // Load current crop
      try {
        const cropData = await apiGet("/api/current-crop");
        if (cropData.currentCrop) {
          setCurrentCrop(cropData.currentCrop);
        }
      } catch (e) {
        console.error("Current crop error", e);
      }

      // Load latest smart recommendations
      try {
        const data = await apiGet("/api/recommendations");
        setRecommendations(data.recommendations || []);
      } catch (e) {
        console.error("Recommendations error", e);
      }
    } finally {
      setLoading(false);
    }
  };

  const latestRecommendation = recommendations[0] || null;

  const deleteRecommendation = async (id) => {
    if (!id) return;
    setDeletingId(id);
    try {
      await apiDelete(`/api/recommendations/${encodeURIComponent(id)}`);
      setRecommendations((prev) => prev.filter((r) => r._id !== id));
      toast({ title: "Deleted", description: "Farm Health Score entry removed." });
    } catch (e) {
      toast({
        title: "Delete failed",
        description: e?.message || "Unable to delete this entry.",
        variant: "destructive",
      });
    } finally {
      setDeletingId(null);
    }
  };

  const generateRecommendation = async () => {
    setRecoLoading(true);
    try {
      const body = {};
      if (currentCrop?._id) {
        body.cropId = currentCrop._id;
      }
      const data = await apiPost("/api/recommendations", body);
      if (data.recommendation) {
        setRecommendations((prev) => [data.recommendation, ...prev]);
        toast({
          title: "Smart recommendation generated",
          description: "Farm Health Score and actionable advice updated.",
        });
      }
    } catch (e) {
      toast({
        title: "Failed to generate recommendation",
        description: e?.message || "Please check your current crop and try again.",
        variant: "destructive",
      });
    } finally {
      setRecoLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <DashboardHeader title="Dashboard" subtitle="Welcome back! Here's your farm overview." />
        <div className="flex items-center justify-center p-8 min-h-[60vh]">
          <div className="relative w-24 h-24">
            <div className="absolute inset-0 rounded-full border-4 border-emerald-200 border-t-emerald-600 animate-spin" />
            <div className="absolute inset-3 rounded-full bg-gradient-to-br from-emerald-50 to-green-100 flex items-center justify-center">
              <Sprout className="w-6 h-6 text-emerald-700" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader title="Dashboard" subtitle="Welcome back! Here's your farm overview." />

      <div className="p-4 lg:p-6 space-y-6 w-full mx-auto">
        {/* Notifications */}
        {notifications.length > 0 && (
          <div className="space-y-2">
            {notifications.slice(0, 3).map((notif, i) => {
              const isWarn = notif.severity === "warning" || notif.severity === "critical";
              const icon =
                notif.type === "market" ? (
                  <Coins className="w-5 h-5" />
                ) : notif.type === "resource" ? (
                  <Droplets className="w-5 h-5" />
                ) : notif.type === "weather" ? (
                  <Cloud className="w-5 h-5" />
                ) : (
                  <Bell className="w-5 h-5" />
                );

              return (
                <Card
                  key={i}
                  className={[
                    "rounded-2xl border shadow-sm transition-all",
                    isWarn
                      ? "bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200/80 hover:shadow-md"
                      : "bg-gradient-to-br from-emerald-50 to-green-50 border-emerald-200/80 hover:shadow-md",
                  ].join(" ")}
                >
                  <CardContent className="p-4 flex items-start gap-3">
                    <div
                      className={[
                        "w-10 h-10 rounded-2xl flex items-center justify-center border",
                        isWarn
                          ? "bg-amber-100 border-amber-200 text-amber-900"
                          : "bg-emerald-100 border-emerald-200 text-emerald-900",
                      ].join(" ")}
                    >
                      {icon}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-foreground truncate">{notif.title}</p>
                      <p className="text-xs text-muted-foreground mt-1 whitespace-pre-wrap">{notif.message}</p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {/* Weather & Location Card */}
        {weather && (
          <Card className="bg-gradient-to-br from-emerald-50 via-green-50 to-amber-50 border-emerald-200/70 shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 font-extrabold text-foreground">
                <Cloud className="w-5 h-5 text-primary" />
                Weather & Location
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="rounded-xl border border-border/60 bg-card/60 p-3 flex items-start gap-3">
                  <MapPin className="w-6 h-6 text-primary mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">Location</p>
                    <p className="font-semibold">{weather.location || user?.location?.name || "Not set"}</p>
                  </div>
                </div>
                <div className="rounded-xl border border-border/60 bg-card/60 p-3 flex items-start gap-3">
                  <Thermometer className="w-6 h-6 text-warning mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">Temperature</p>
                    <p className="font-semibold">{weather.temperature?.toFixed(1)}°C</p>
                  </div>
                </div>
                <div className="rounded-xl border border-border/60 bg-card/60 p-3 flex items-start gap-3">
                  <Cloud className="w-6 h-6 text-info mt-0.5" />
                  <div>
                    <p className="text-xs text-muted-foreground">Condition</p>
                    <p className="font-semibold capitalize">{weather.condition || "Clear"}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Current Crop Status */}
        {currentCrop && (
          <Card className="bg-primary/5 border-primary/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sprout className="w-5 h-5 text-primary" /> Active Crop
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-lg font-semibold">{currentCrop.cropName}</p>
                  <p className="text-sm text-muted-foreground">
                    {currentCrop.fieldSize} acres • Stage: {currentCrop.currentStage}
                  </p>
                </div>
                <Link to="/dashboard/current-crop">
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <ArrowUpRight className="w-5 h-5 text-primary" />
                  </motion.div>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Smart Farm Health & Recommendation */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
          <Card className="lg:col-span-1 bg-gradient-to-br from-emerald-50 via-green-50 to-emerald-100 border-emerald-200/70 h-full">
            <CardHeader>
              <CardTitle className="flex items-center justify-between gap-2">
                <span className="flex items-center gap-2">
                  <Activity className="w-5 h-5 text-primary" />
                  Farm Health Score
                </span>
                {latestRecommendation && (
                  <span className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>{new Date(latestRecommendation.createdAt).toLocaleString()}</span>
                    <button
                      type="button"
                      onClick={() => deleteRecommendation(latestRecommendation._id)}
                      disabled={deletingId === latestRecommendation._id}
                      className="inline-flex items-center justify-center rounded-md p-1 hover:bg-destructive/10 text-destructive disabled:opacity-60"
                      aria-label="Delete this score"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </span>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {latestRecommendation ? (
                <div className="flex flex-col items-center gap-3">
                  <div className="relative w-32 h-32">
                    <div className="absolute inset-0 rounded-full bg-emerald-100" />
                    <div
                      className="absolute inset-2 rounded-full border-4"
                      style={{
                        borderColor:
                          latestRecommendation.farmHealthScore >= 80
                            ? "#16a34a"
                            : latestRecommendation.farmHealthScore >= 50
                            ? "#eab308"
                            : "#dc2626",
                      }}
                    />
                    <div className="absolute inset-5 rounded-full bg-white flex flex-col items-center justify-center">
                      <span className="text-3xl font-bold text-emerald-800">
                        {latestRecommendation.farmHealthScore}
                      </span>
                      <span className="text-[11px] text-muted-foreground">
                        /100 {latestRecommendation.farmHealthLevel}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-center text-emerald-900">
                    {latestRecommendation.explanation}
                  </p>
                </div>
              ) : (
                <div className="text-sm text-muted-foreground">
                  No Farm Health Score yet. Click the button below to generate a smart recommendation using your
                  current crop and weather.
                </div>
              )}
              <button
                type="button"
                onClick={generateRecommendation}
                disabled={recoLoading}
                className="mt-4 w-full inline-flex items-center justify-center rounded-full bg-emerald-600 text-white text-sm font-medium px-4 py-2 hover:bg-emerald-700 transition-colors disabled:opacity-60"
              >
                {recoLoading ? "Generating..." : "Generate Smart Recommendation"}
              </button>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2 h-full">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Droplets className="w-5 h-5 text-primary" />
                Latest Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recommendations.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Once you generate recommendations, they will appear here as a history list.
                </p>
              ) : (
                <div className="space-y-3 text-sm max-h-[26rem] overflow-auto pr-1">
                  {recommendations.slice(0, 4).map((r) => (
                    <div
                      key={r._id}
                      className="p-3 rounded-lg border border-border bg-card flex flex-col gap-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-medium text-foreground">
                          {r.cropName} • {r.growthStage || "Stage N/A"}
                        </p>
                        <span className="flex items-center gap-2 text-[11px] text-muted-foreground">
                          <span>{new Date(r.createdAt).toLocaleString()}</span>
                          <button
                            type="button"
                            onClick={() => deleteRecommendation(r._id)}
                            disabled={deletingId === r._id}
                            className="inline-flex items-center justify-center rounded-md p-1 hover:bg-destructive/10 text-destructive disabled:opacity-60"
                            aria-label="Delete this recommendation"
                            title="Delete"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      </div>
                      {r.irrigationAdvice && (
                        <p className="text-xs text-emerald-900">
                          💧 {r.irrigationAdvice}
                        </p>
                      )}
                      {r.fertilizerAdvice && (
                        <p className="text-xs text-emerald-900">
                          🧪 {r.fertilizerAdvice}
                        </p>
                      )}
                      {Array.isArray(r.riskAlerts) && r.riskAlerts.length > 0 && (
                        <ul className="mt-1 text-[11px] text-red-700 list-disc list-inside">
                          {r.riskAlerts.map((a, idx) => (
                            <li key={idx}>{a}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Calendar (above Quick Actions) */}
        <FarmCalendar className="mt-2" />

        {/* Quick Actions */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
            {quickActions.map((action, index) => (
              <motion.div
                key={action.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: index * 0.1 }}
              >
                <Link to={action.href}>
                  <Card className="hover:shadow-lg transition-all cursor-pointer h-full">
                    <CardContent className="p-6 flex flex-col items-center text-center">
                      <div className={`w-12 h-12 rounded-xl ${action.color} flex items-center justify-center mb-3`}>
                        <action.icon className="w-6 h-6 text-white" />
                      </div>
                      <h3 className="font-semibold text-sm mb-1">{action.title}</h3>
                      <p className="text-xs text-muted-foreground">{action.description}</p>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
