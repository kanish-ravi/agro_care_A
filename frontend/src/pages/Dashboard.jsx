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
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/AuthContext";
import { apiGet } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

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
    } finally {
      setLoading(false);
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

      <div className="p-4 lg:p-6 space-y-6">
        {/* Notifications */}
        {notifications.length > 0 && (
          <div className="space-y-2">
            {notifications.slice(0, 3).map((notif, i) => (
              <Alert key={i} variant={notif.severity === "critical" ? "destructive" : "default"}>
                <Bell className="h-4 w-4" />
                <AlertTitle>{notif.title}</AlertTitle>
                <AlertDescription>{notif.message}</AlertDescription>
              </Alert>
            ))}
          </div>
        )}

        {/* Weather & Location Card */}
        {weather && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Cloud className="w-5 h-5 text-primary" /> Weather & Location
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="flex items-center gap-3">
                  <MapPin className="w-6 h-6 text-primary" />
                  <div>
                    <p className="text-xs text-muted-foreground">Location</p>
                    <p className="font-semibold">{weather.location || user?.location?.name || "Not set"}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Thermometer className="w-6 h-6 text-warning" />
                  <div>
                    <p className="text-xs text-muted-foreground">Temperature</p>
                    <p className="font-semibold">{weather.temperature?.toFixed(1)}°C</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <Cloud className="w-6 h-6 text-info" />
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
