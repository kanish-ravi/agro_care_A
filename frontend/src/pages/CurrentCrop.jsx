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
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiPost, apiGet } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";

const cropOptions = ["Wheat", "Rice", "Corn", "Cotton", "Sugarcane", "Soybean"];

const CurrentCrop = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [currentCrop, setCurrentCrop] = useState(null);
  const [todayGuidance, setTodayGuidance] = useState(null);
  const [showStartForm, setShowStartForm] = useState(false);
  const [formData, setFormData] = useState({
    cropName: "",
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
    } catch (e) {
      console.error("Load guidance error", e);
    }
  };

  const handleStartCultivation = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const data = await apiPost("/api/current-crop/start", formData);
      setCurrentCrop(data.currentCrop);
      setShowStartForm(false);
      toast({ title: "Cultivation Started!", description: `Started tracking ${formData.cropName}` });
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
                  <Select value={formData.cropName} onValueChange={(v) => setFormData({ ...formData, cropName: v })}>
                    <SelectTrigger><SelectValue placeholder="Select crop" /></SelectTrigger>
                    <SelectContent>{cropOptions.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                  </Select>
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
