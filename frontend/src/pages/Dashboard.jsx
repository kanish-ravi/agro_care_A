import { useState, useEffect, useMemo } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import CircularProgress from "@/components/ui/CircularProgress";
import PageTransition from "@/components/ui/PageTransition";
import { PageSkeleton } from "@/components/ui/LoadingSkeleton";
import EmptyState from "@/components/ui/EmptyState";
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
  Wind,
  Droplet,
  Bell,
  Activity,
  Trash2,
  IndianRupee,
  AlertTriangle,
  Leaf,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";
import { apiDelete, apiGet, apiPost } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import FarmCalendar from "./FarmCalendar";

const greeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good Morning";
  if (h < 17) return "Good Afternoon";
  return "Good Evening";
};

const quickActions = [
  {
    title: "Current Crop",
    description: "Track cultivation",
    icon: Sprout,
    href: "/dashboard/current-crop",
    color: "bg-[#16A34A]",
  },
  {
    title: "Crop Planner",
    description: "Find best crops",
    icon: Leaf,
    href: "/dashboard/crop-suitability",
    color: "bg-[#22C55E]",
  },
  {
    title: "Risk Assessment",
    description: "Weather risks",
    icon: Shield,
    href: "/dashboard/risk-assessment",
    color: "bg-[#F59E0B]",
  },
  {
    title: "Disease Detection",
    description: "Leaf analysis",
    icon: Camera,
    href: "/dashboard/disease-detection",
    color: "bg-[#EF4444]",
  },
  {
    title: "Market Prices",
    description: "Live crop prices",
    icon: Coins,
    href: "/dashboard/market-prices",
    color: "bg-[#14532D]",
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

      try {
        const weatherData = await apiGet("/api/weather/today");
        setWeather(weatherData);
      } catch (e) {
        console.error("Weather error", e);
      }

      try {
        const notifData = await apiGet("/api/notifications");
        setNotifications(notifData.notifications || []);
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

      try {
        const cropData = await apiGet("/api/current-crop");
        if (cropData.currentCrop) setCurrentCrop(cropData.currentCrop);
      } catch (e) {
        console.error("Current crop error", e);
      }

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

  const healthStatus = useMemo(() => {
    const score = latestRecommendation?.farmHealthScore ?? null;
    if (score == null) return null;
    if (score >= 80) return "Excellent";
    if (score >= 50) return "Good";
    return "Needs Attention";
  }, [latestRecommendation]);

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
      if (currentCrop?._id) body.cropId = currentCrop._id;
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

  const farmerName = user?.displayName || user?.username || "Farmer";

  const analytics = [
    {
      label: "Active Crops",
      value: currentCrop ? "1" : "0",
      icon: Sprout,
      tone: "text-[#16A34A] bg-[#F0FDF4]",
    },
    {
      label: "Health Score",
      value: latestRecommendation?.farmHealthScore ?? "—",
      icon: Activity,
      tone: "text-[#14532D] bg-muted",
    },
    {
      label: "Risk Level",
      value: latestRecommendation?.farmHealthLevel || healthStatus || "—",
      icon: Shield,
      tone: "text-[#F59E0B] bg-amber-50 dark:bg-amber-950/30",
    },
    {
      label: "Alerts",
      value: String(notifications.length),
      icon: AlertTriangle,
      tone: "text-[#EF4444] bg-red-50 dark:bg-red-950/30",
    },
    {
      label: "Water Advice",
      value: latestRecommendation?.irrigationAdvice ? "Ready" : "—",
      icon: Droplets,
      tone: "text-sky-600 bg-sky-50 dark:bg-sky-950/30",
    },
    {
      label: "Field Size",
      value: currentCrop?.fieldSize ? `${currentCrop.fieldSize} ac` : "—",
      icon: IndianRupee,
      tone: "text-emerald-700 bg-emerald-50 dark:bg-emerald-950/30",
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <DashboardHeader title="Dashboard" subtitle="Loading your farm overview..." />
        <PageSkeleton />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader
        title={`${greeting()}, ${farmerName}`}
        subtitle="Here's your farm overview for today"
      />

      <PageTransition className="page-shell">
        {/* Weather strip */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-primary/10 flex items-center justify-center">
                <Cloud className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h2 className="text-lg font-semibold">Today&apos;s Weather</h2>
                <p className="text-xs text-muted-foreground">
                  {weather?.location || user?.location?.name || "Set location in Profile"}
                </p>
              </div>
            </div>
            <p className="text-sm capitalize text-muted-foreground">
              {weather?.condition || "—"}
            </p>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[
              {
                icon: Thermometer,
                label: "Temperature",
                value: weather?.temperature != null ? `${weather.temperature.toFixed(1)}°C` : "—",
              },
              {
                icon: Droplet,
                label: "Humidity",
                value: weather?.humidity != null ? `${weather.humidity}%` : "—",
              },
              {
                icon: Wind,
                label: "Wind",
                value: weather?.windSpeed != null ? `${weather.windSpeed} km/h` : "—",
              },
              {
                icon: Cloud,
                label: "Rain Chance",
                value:
                  weather?.rainChance != null
                    ? `${weather.rainChance}%`
                    : weather?.precipitation != null
                      ? `${weather.precipitation}%`
                      : "—",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border border-border/70 bg-muted/40 p-3 flex items-start gap-3"
              >
                <item.icon className="w-5 h-5 text-primary mt-0.5 shrink-0" />
                <div>
                  <p className="text-xs text-muted-foreground">{item.label}</p>
                  <p className="font-semibold text-sm sm:text-base">{item.value}</p>
                </div>
              </div>
            ))}
          </div>
        </motion.div>

        {/* Analytics cards */}
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
          {analytics.map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <Card className="card-stat h-full hover:-translate-y-0.5">
                <CardContent className="p-4">
                  <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${stat.tone}`}>
                    <stat.icon className="w-4 h-4" />
                  </div>
                  <p className="text-xs text-muted-foreground mb-0.5">{stat.label}</p>
                  <p className="text-lg font-bold truncate">{stat.value}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>

        {/* Farm Health + Recommendations */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 items-stretch">
          <Card className="lg:col-span-1 border-border shadow-sm overflow-hidden">
            <div className="bg-hero-gradient px-5 py-4 text-white">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-semibold flex items-center gap-2">
                  <Activity className="w-4 h-4" /> Farm Health Index
                </h3>
                {latestRecommendation && (
                  <button
                    type="button"
                    onClick={() => deleteRecommendation(latestRecommendation._id)}
                    disabled={deletingId === latestRecommendation._id}
                    className="p-1.5 rounded-lg hover:bg-white/15 disabled:opacity-60"
                    aria-label="Delete this score"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
              {latestRecommendation && (
                <p className="text-xs text-white/70 mt-1">
                  {new Date(latestRecommendation.createdAt).toLocaleString()}
                </p>
              )}
            </div>
            <CardContent className="p-5 flex flex-col items-center gap-4">
              {latestRecommendation ? (
                <>
                  <CircularProgress
                    value={latestRecommendation.farmHealthScore}
                    status={healthStatus || latestRecommendation.farmHealthLevel}
                  />
                  <p className="text-sm text-center text-muted-foreground leading-relaxed">
                    {latestRecommendation.explanation}
                  </p>
                </>
              ) : (
                <EmptyState
                  icon={Activity}
                  title="No health score yet"
                  description="Generate a smart recommendation using your current crop and weather."
                  className="border-0 bg-transparent py-6 w-full"
                />
              )}
              <Button
                onClick={generateRecommendation}
                disabled={recoLoading}
                className="w-full rounded-xl"
              >
                {recoLoading ? "Generating..." : "Generate Smart Recommendation"}
              </Button>
            </CardContent>
          </Card>

          <Card className="lg:col-span-2 shadow-sm">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Droplets className="w-5 h-5 text-primary" />
                Latest Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recommendations.length === 0 ? (
                <EmptyState
                  title="No recommendations yet"
                  description="Once generated, your irrigation, fertilizer, and risk advice appear here."
                  className="py-10"
                />
              ) : (
                <div className="space-y-3 max-h-[26rem] overflow-auto pr-1">
                  {recommendations.slice(0, 5).map((r) => (
                    <div
                      key={r._id}
                      className="p-4 rounded-xl border border-border bg-muted/30 hover:bg-muted/50 transition-colors"
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <p className="font-semibold text-sm">
                          {r.cropName} • {r.growthStage || "Stage N/A"}
                        </p>
                        <span className="flex items-center gap-2 text-[11px] text-muted-foreground">
                          <span>{new Date(r.createdAt).toLocaleString()}</span>
                          <button
                            type="button"
                            onClick={() => deleteRecommendation(r._id)}
                            disabled={deletingId === r._id}
                            className="p-1 rounded-md hover:bg-destructive/10 text-destructive disabled:opacity-60"
                            aria-label="Delete recommendation"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </span>
                      </div>
                      {r.irrigationAdvice && (
                        <p className="text-xs text-foreground/80 mb-1">💧 {r.irrigationAdvice}</p>
                      )}
                      {r.fertilizerAdvice && (
                        <p className="text-xs text-foreground/80 mb-1">🧪 {r.fertilizerAdvice}</p>
                      )}
                      {Array.isArray(r.riskAlerts) && r.riskAlerts.length > 0 && (
                        <ul className="mt-1 text-[11px] text-destructive list-disc list-inside">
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

        {/* Active crop + Alerts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {currentCrop ? (
            <Card className="shadow-sm hover:shadow-md transition-shadow">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center justify-between text-lg">
                  <span className="flex items-center gap-2">
                    <Sprout className="w-5 h-5 text-primary" /> Active Crop
                  </span>
                  <Link to="/dashboard/current-crop" aria-label="View current crop">
                    <ArrowUpRight className="w-5 h-5 text-primary" />
                  </Link>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-xl font-bold">{currentCrop.cropName}</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {currentCrop.fieldSize} acres · Stage: {currentCrop.currentStage}
                </p>
                <Button asChild variant="outline" className="mt-4 rounded-xl">
                  <Link to="/dashboard/current-crop">View Details</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <EmptyState
              icon={Sprout}
              title="No crops added yet"
              description="Start by adding your first crop to unlock health scores and recommendations."
              actionLabel="Add Crop"
              onAction={() => (window.location.href = "/dashboard/current-crop")}
            />
          )}

          <Card className="shadow-sm">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center justify-between text-lg">
                <span className="flex items-center gap-2">
                  <span className="w-8 h-8 rounded-lg bg-warning/15 flex items-center justify-center">
                    <Bell className="w-4 h-4 text-warning" />
                  </span>
                  Smart Alerts
                </span>
                <Link to="/dashboard/alerts" className="text-xs text-primary font-medium hover:underline">
                  View all
                </Link>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {notifications.length === 0 ? (
                <p className="text-sm text-muted-foreground py-6 text-center">
                  No alerts right now. You&apos;re all clear.
                </p>
              ) : (
                notifications.slice(0, 4).map((notif, i) => {
                  const isWarn = notif.severity === "warning" || notif.severity === "critical";
                  return (
                    <div
                      key={i}
                      className={`rounded-xl border p-3 ${
                        isWarn
                          ? "border-amber-200 bg-amber-50/80 dark:bg-amber-950/20 dark:border-amber-800"
                          : "border-border bg-muted/40"
                      }`}
                    >
                      <p className="text-sm font-semibold truncate">{notif.title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                        {notif.message}
                      </p>
                    </div>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>

        <FarmCalendar className="mt-1" />

        <div>
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {quickActions.map((action, index) => (
              <motion.div
                key={action.title}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: index * 0.06 }}
                whileHover={{ y: -3 }}
              >
                <Link to={action.href}>
                  <Card className="hover:shadow-md transition-all cursor-pointer h-full border-border">
                    <CardContent className="p-5 flex flex-col items-center text-center">
                      <div
                        className={`w-11 h-11 rounded-xl ${action.color} flex items-center justify-center mb-3 shadow-sm`}
                      >
                        <action.icon className="w-5 h-5 text-white" />
                      </div>
                      <h3 className="font-semibold text-sm mb-0.5">{action.title}</h3>
                      <p className="text-xs text-muted-foreground">{action.description}</p>
                    </CardContent>
                  </Card>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>

        <footer className="pt-4 pb-2 border-t border-border flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span>AgroCare AI · v1.0</span>
          <span>Intelligent Crop Planning Platform</span>
        </footer>
      </PageTransition>
    </div>
  );
};

export default Dashboard;
