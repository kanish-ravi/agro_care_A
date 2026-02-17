import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import {
  Sprout,
  Droplets,
  Cloud,
  Thermometer,
  AlertTriangle,
  CheckCircle,
  TrendingUp,
  Calendar,
  Leaf,
  Youtube,
  BookOpen,
  ExternalLink,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiPost, apiGet } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";

const cropOptions = [
  "Wheat", "Rice", "Corn", "Cotton", "Sugarcane", "Soybean",
  "Barley", "Millet", "Sorghum", "Potato", "Tomato", "Onion",
  "Chili", "Turmeric", "Ginger", "Others"
];

// Crop resources mapping
const cropResources = {
  "Wheat": {
    youtube: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", // Replace with actual wheat cultivation video
    article: "https://en.wikipedia.org/wiki/Wheat",
    articleTitle: "Wheat Cultivation Guide"
  },
  "Rice": {
    youtube: "https://www.youtube.com/watch?v=dQw4w9WgXcQ", // Replace with actual rice cultivation video
    article: "https://en.wikipedia.org/wiki/Rice",
    articleTitle: "Rice Farming Techniques"
  },
  "Corn": {
    youtube: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    article: "https://en.wikipedia.org/wiki/Maize",
    articleTitle: "Corn/Maize Growing Guide"
  },
  "Cotton": {
    youtube: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    article: "https://en.wikipedia.org/wiki/Cotton",
    articleTitle: "Cotton Cultivation Methods"
  },
  "Sugarcane": {
    youtube: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    article: "https://en.wikipedia.org/wiki/Sugarcane",
    articleTitle: "Sugarcane Farming Guide"
  },
  "Soybean": {
    youtube: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    article: "https://en.wikipedia.org/wiki/Soybean",
    articleTitle: "Soybean Production Guide"
  },
  "Barley": {
    youtube: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    article: "https://en.wikipedia.org/wiki/Barley",
    articleTitle: "Barley Cultivation"
  },
  "Millet": {
    youtube: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    article: "https://en.wikipedia.org/wiki/Millet",
    articleTitle: "Millet Growing Guide"
  },
  "Sorghum": {
    youtube: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    article: "https://en.wikipedia.org/wiki/Sorghum",
    articleTitle: "Sorghum Farming"
  },
  "Potato": {
    youtube: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    article: "https://en.wikipedia.org/wiki/Potato",
    articleTitle: "Potato Cultivation Guide"
  },
  "Tomato": {
    youtube: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    article: "https://en.wikipedia.org/wiki/Tomato",
    articleTitle: "Tomato Growing Techniques"
  },
  "Onion": {
    youtube: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    article: "https://en.wikipedia.org/wiki/Onion",
    articleTitle: "Onion Farming Guide"
  },
  "Chili": {
    youtube: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    article: "https://en.wikipedia.org/wiki/Chili_pepper",
    articleTitle: "Chili Pepper Cultivation"
  },
  "Turmeric": {
    youtube: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    article: "https://en.wikipedia.org/wiki/Turmeric",
    articleTitle: "Turmeric Growing Guide"
  },
  "Ginger": {
    youtube: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
    article: "https://en.wikipedia.org/wiki/Ginger",
    articleTitle: "Ginger Cultivation Methods"
  },
  "Others": {
    youtube: "",
    article: "",
    articleTitle: ""
  }
};

const CurrentCrop = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [currentCrop, setCurrentCrop] = useState(null);
  const [todayGuidance, setTodayGuidance] = useState(null);
  const [weatherForecast, setWeatherForecast] = useState(null);
  const [showStartForm, setShowStartForm] = useState(false);
  const [formData, setFormData] = useState({
    cropName: "",
    customCropName: "",
    fieldSize: "",
    startDate: new Date().toISOString().split("T")[0],
    expectedHarvestDate: "",
  });

  useEffect(() => {
    loadCurrentCrop();
  }, []);

  const loadCurrentCrop = async () => {
    try {
      const data = await apiGet("/api/current-crop");
      if (data.currentCrop) {
        setCurrentCrop(data.currentCrop);
        loadTodayGuidance();
      }
    } catch (e) {
      console.error("Load crop error", e);
    }
  };

  const loadTodayGuidance = async () => {
    try {
      const data = await apiGet("/api/current-crop/today");
      setTodayGuidance(data);
      // Load weather forecast
      loadWeatherForecast();
      
      // Auto-save summary for Current Crop daily guidance
      if (currentCrop && data) {
        try {
          const summaryContent = `Crop: ${currentCrop.cropName}\nField Size: ${currentCrop.fieldSize} acres\nCurrent Stage: ${data.currentStage}\nDays Since Start: ${data.daysSinceStart || 0}\n\nWeather Conditions:\n- Temperature: ${data.weather?.temperature?.toFixed(1)}°C\n- Humidity: ${data.weather?.humidity}%\n- Rainfall: ${data.weather?.rainfall?.toFixed(1)}mm\n- Wind Speed: ${data.weather?.windSpeed?.toFixed(1)} km/h\n\nWater Required: ${data.waterRequired} liters\n\nRecommendations:\n${data.recommendations?.map(r => `- ${r}`).join('\n') || 'None'}\n\n${data.pestControl ? `Pest Control: ${data.pestControl}` : ''}`;
          
          await apiPost("/api/summary", {
            featureType: "Current Crop",
            title: `Daily Guidance - ${currentCrop.cropName} (${new Date().toLocaleDateString()})`,
            content: summaryContent,
            metadata: {
              cropName: currentCrop.cropName,
              fieldSize: currentCrop.fieldSize,
              currentStage: data.currentStage,
              daysSinceStart: data.daysSinceStart,
            },
          });
        } catch (summaryErr) {
          console.error("Failed to save summary", summaryErr);
        }
      }
    } catch (e) {
      console.error("Load guidance error", e);
    }
  };

  const loadWeatherForecast = async () => {
    try {
      const data = await apiGet("/api/weather/forecast");
      setWeatherForecast(data.forecast || []);
    } catch (e) {
      console.error("Load forecast error", e);
    }
  };

  const handleStartCultivation = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const cropNameToUse = formData.cropName === "Others" ? formData.customCropName : formData.cropName;
      if (!cropNameToUse || cropNameToUse.trim() === "") {
        toast({ title: "Error", description: "Please enter a crop name", variant: "destructive" });
        setIsLoading(false);
        return;
      }
      const data = await apiPost("/api/current-crop/start", { ...formData, cropName: cropNameToUse });
      setCurrentCrop(data.currentCrop);
      setShowStartForm(false);
      toast({ title: "Cultivation Started!", description: `Started tracking ${cropNameToUse}` });
      loadTodayGuidance();
    } catch (e) {
      toast({ title: "Error", description: e?.message || "Failed to start cultivation", variant: "destructive" });
    }
    setIsLoading(false);
  };

  const handleUpdateStage = async (stage) => {
    try {
      await apiPost("/api/current-crop/stage", { stage });
      loadCurrentCrop();
      toast({ title: "Stage Updated", description: `Crop stage updated to ${stage}` });
    } catch (e) {
      toast({ title: "Error", description: "Failed to update stage", variant: "destructive" });
    }
  };

  const handleComplete = async () => {
    const finalYield = prompt("Enter final yield (quintals):");
    const marketPrice = prompt("Enter market price per quintal (₹):");
    const totalInvestment = prompt("Enter total investment (₹):");

    if (!finalYield || !marketPrice || !totalInvestment) return;

    try {
      const data = await apiPost("/api/current-crop/complete", {
        finalYield: parseFloat(finalYield),
        marketPrice: parseFloat(marketPrice),
        totalInvestment: parseFloat(totalInvestment),
      });
      setCurrentCrop(data.currentCrop);
      toast({ title: "Cultivation Completed!", description: "Profit/Loss summary available" });
    } catch (e) {
      toast({ title: "Error", description: "Failed to complete cultivation", variant: "destructive" });
    }
  };

  const getStageProgress = () => {
    const stages = ["seeding", "germination", "vegetative", "flowering", "harvest"];
    const currentIndex = stages.indexOf(currentCrop?.currentStage || "seeding");
    return ((currentIndex + 1) / stages.length) * 100;
  };

  if (!currentCrop && !showStartForm) {
    return (
      <div className="min-h-screen bg-background">
        <DashboardHeader title="Current Crop" subtitle="Track your cultivation progress" />
        <div className="p-4 lg:p-6">
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Sprout className="w-16 h-16 text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Active Crop</h3>
              <p className="text-muted-foreground mb-6 text-center">Start tracking a crop to get daily guidance and recommendations.</p>
              <Button onClick={() => setShowStartForm(true)}>Start New Cultivation</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  if (showStartForm) {
    return (
      <div className="min-h-screen bg-background">
        <DashboardHeader title="Start Cultivation" subtitle="Begin tracking your crop" />
        <div className="p-4 lg:p-6 max-w-2xl mx-auto">
          <Card>
            <CardHeader>
              <CardTitle>New Cultivation</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleStartCultivation} className="space-y-4">
                <div className="space-y-2">
                  <Label>Crop Name</Label>
                  <Select value={formData.cropName} onValueChange={(v) => setFormData({ ...formData, cropName: v, customCropName: "" })}>
                    <SelectTrigger><SelectValue placeholder="Select crop" /></SelectTrigger>
                    <SelectContent>{cropOptions.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                  </Select>
                  {formData.cropName === "Others" && (
                    <Input
                      placeholder="Enter custom crop name"
                      value={formData.customCropName}
                      onChange={(e) => setFormData({ ...formData, customCropName: e.target.value })}
                      required
                    />
                  )}
                </div>
                <div className="space-y-2">
                  <Label>Field Size (acres)</Label>
                  <Input
                    type="number"
                    step="0.1"
                    placeholder="e.g., 2"
                    value={formData.fieldSize}
                    onChange={(e) => setFormData({ ...formData, fieldSize: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Start Date</Label>
                  <Input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label>Expected Harvest Date (Optional)</Label>
                  <Input
                    type="date"
                    value={formData.expectedHarvestDate}
                    onChange={(e) => setFormData({ ...formData, expectedHarvestDate: e.target.value })}
                  />
                </div>
                <div className="flex gap-3">
                  <Button type="submit" disabled={isLoading} className="flex-1">Start Cultivation</Button>
                  <Button type="button" variant="outline" onClick={() => setShowStartForm(false)}>Cancel</Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader title="Current Crop" subtitle={`Tracking: ${currentCrop.cropName}`} />
      <div className="p-4 lg:p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Today's Guidance */}
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="lg:col-span-2 space-y-6">
            {todayGuidance && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-primary" /> Today's Guidance
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="p-3 rounded-lg bg-secondary/50">
                      <Thermometer className="w-5 h-5 text-warning mb-1" />
                      <p className="text-xs text-muted-foreground">Temperature</p>
                      <p className="font-semibold">{todayGuidance.weather?.temperature?.toFixed(1)}°C</p>
                    </div>
                    <div className="p-3 rounded-lg bg-secondary/50">
                      <Cloud className="w-5 h-5 text-info mb-1" />
                      <p className="text-xs text-muted-foreground">Humidity</p>
                      <p className="font-semibold">{todayGuidance.weather?.humidity}%</p>
                    </div>
                    <div className="p-3 rounded-lg bg-secondary/50">
                      <Droplets className="w-5 h-5 text-primary mb-1" />
                      <p className="text-xs text-muted-foreground">Rainfall</p>
                      <p className="font-semibold">{todayGuidance.weather?.rainfall?.toFixed(1)}mm</p>
                    </div>
                    <div className="p-3 rounded-lg bg-secondary/50">
                      <Leaf className="w-5 h-5 text-success mb-1" />
                      <p className="text-xs text-muted-foreground">Stage</p>
                      <p className="font-semibold capitalize">{todayGuidance.currentStage}</p>
                    </div>
                  </div>

                  <div className="p-4 rounded-xl bg-primary/10 border border-primary/20">
                    <div className="flex items-center gap-2 mb-2">
                      <Droplets className="w-5 h-5 text-primary" />
                      <h4 className="font-semibold">Water Required Today</h4>
                    </div>
                    <p className="text-2xl font-bold text-primary">{todayGuidance.waterRequired} liters</p>
                    <p className="text-sm text-muted-foreground mt-1">For {currentCrop.fieldSize} acres</p>
                  </div>

                  {todayGuidance.recommendations && todayGuidance.recommendations.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-2 flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-success" /> Recommendations
                      </h4>
                      <ul className="space-y-1">
                        {todayGuidance.recommendations.map((rec, i) => (
                          <li key={i} className="text-sm text-muted-foreground flex items-start gap-2">
                            <span className="text-success mt-1">•</span> {rec}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {todayGuidance.pestControl && (
                    <div className="p-3 rounded-lg bg-warning/10 border border-warning/20">
                      <div className="flex items-center gap-2 mb-1">
                        <AlertTriangle className="w-4 h-4 text-warning" />
                        <span className="font-medium text-sm">Natural Pest Control Suggestion</span>
                      </div>
                      <p className="text-sm text-muted-foreground">{todayGuidance.pestControl}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Weather Prediction */}
            {weatherForecast && weatherForecast.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Cloud className="w-5 h-5 text-primary" /> Weather Prediction (5-Day Forecast)
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {weatherForecast.map((day, index) => (
                      <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-secondary/50">
                        <div className="flex items-center gap-3">
                          <div>
                            <p className="text-sm font-medium">
                              {index === 0 ? "Today" : new Date(day.date).toLocaleDateString("en-US", { weekday: "short" })}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(day.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="text-right">
                            <p className="text-sm font-semibold">{day.maxTemp?.toFixed(1) || day.maxTemp}°C</p>
                            <p className="text-xs text-muted-foreground">{day.minTemp?.toFixed(1) || day.minTemp}°C</p>
                          </div>
                          <div className="text-right">
                            <Droplets className="w-4 h-4 text-info inline mr-1" />
                            <span className="text-xs">{day.precipitation?.toFixed(1) || 0}mm</span>
                          </div>
                          <div className="text-xs capitalize text-muted-foreground">
                            {day.condition || "Clear"}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Lifecycle Stages */}
            <Card>
              <CardHeader>
                <CardTitle>Crop Lifecycle</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <Progress value={getStageProgress()} className="h-3" />
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                    {["seeding", "germination", "vegetative", "flowering", "harvest"].map((stage) => (
                      <button
                        key={stage}
                        onClick={() => handleUpdateStage(stage)}
                        className={`p-2 rounded-lg text-xs font-medium capitalize transition-colors ${
                          currentCrop.currentStage === stage
                            ? "bg-primary text-primary-foreground"
                            : "bg-secondary text-muted-foreground hover:bg-secondary/80"
                        }`}
                      >
                        {stage}
                      </button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          {/* Crop Info & Actions */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Crop Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-xs text-muted-foreground">Crop</p>
                  <p className="font-semibold">{currentCrop.cropName}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Field Size</p>
                  <p className="font-semibold">{currentCrop.fieldSize} acres</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Started</p>
                  <p className="font-semibold">{new Date(currentCrop.startDate).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Days Since Start</p>
                  <p className="font-semibold">{todayGuidance?.daysSinceStart || 0} days</p>
                </div>
                
                {/* Crop Learning Resources */}
                {cropResources[currentCrop.cropName] && cropResources[currentCrop.cropName].youtube && (
                  <div className="pt-3 border-t space-y-2">
                    <p className="text-xs text-muted-foreground mb-2">Learning Resources</p>
                    {cropResources[currentCrop.cropName].youtube && (
                      <a
                        href={cropResources[currentCrop.cropName].youtube}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 p-2 rounded-lg bg-primary/10 hover:bg-primary/20 transition-colors group"
                      >
                        <Youtube className="w-4 h-4 text-destructive" />
                        <span className="text-sm font-medium">Watch Video Guide</span>
                        <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </a>
                    )}
                    {cropResources[currentCrop.cropName].article && (
                      <a
                        href={cropResources[currentCrop.cropName].article}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 p-2 rounded-lg bg-primary/10 hover:bg-primary/20 transition-colors group"
                      >
                        <BookOpen className="w-4 h-4 text-primary" />
                        <span className="text-sm font-medium">{cropResources[currentCrop.cropName].articleTitle || "Read Article"}</span>
                        <ExternalLink className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </a>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {currentCrop.isCompleted && (
              <Card className="bg-success/10 border-success/20">
                <CardHeader>
                  <CardTitle className="text-success">Profit & Loss Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Total Investment</p>
                    <p className="font-semibold">₹{currentCrop.totalInvestment?.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Final Yield</p>
                    <p className="font-semibold">{currentCrop.finalYield} quintals</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Market Price</p>
                    <p className="font-semibold">₹{currentCrop.marketPrice}/quintal</p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Total Revenue</p>
                    <p className="font-semibold">₹{currentCrop.totalRevenue?.toLocaleString()}</p>
                  </div>
                  <div className="pt-3 border-t">
                    <p className="text-xs text-muted-foreground">Profit/Loss</p>
                    <p className={`text-2xl font-bold ${currentCrop.profit >= 0 ? "text-success" : "text-destructive"}`}>
                      {currentCrop.profit >= 0 ? "+" : ""}₹{currentCrop.profit?.toLocaleString()}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            {!currentCrop.isCompleted && (
              <Button onClick={handleComplete} variant="outline" className="w-full">
                Complete Cultivation
              </Button>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default CurrentCrop;
