import { useState, useEffect, useMemo } from "react";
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
import { CROP_OPTIONS_WITH_OTHERS } from "@/constants/crops";
import LocationPicker from "@/components/LocationPicker";

import RiceF from "../assets/Rice flowering.jpg";
import RiceG from "../assets/Rice Germination.jpg";
import RiceV from "../assets/Rice Veg.jpg";
import RiceS from "../assets/Rice Seeding.jpg";
import harvest from "../assets/Harvesting.jpg";

const cropOptions = CROP_OPTIONS_WITH_OTHERS;

// Generic lifecycle stage labels and descriptions
const baseLifecycleStages = [
  {
    key: "seeding",
    label: "Seed Selection",
    description: "Choosing high–quality, disease‑free seeds.",
  },
  {
    key: "germination",
    label: "Germination",
    description: "Seeds sprout and emerge from the soil.",
  },
  {
    key: "vegetative",
    label: "Vegetative",
    description: "Leaves and stems grow rapidly.",
  },
  {
    key: "flowering",
    label: "Flowering",
    description: "Plants bloom and form reproductive organs.",
  },
  {
    key: "harvest",
    label: "Harvesting",
    description: "Mature crop is harvested from the field.",
  },
];

// Crop-specific lifecycle images (Pexels CDN) with graceful fallback to generic images
const cropLifecycleImagesByName = {
  Corn: {
    seeding: "https://images.pexels.com/photos/158603/corn-seed-maize-seed-corn-seed-maize-158603.jpeg?auto=compress&cs=tinysrgb&w=1200",
    germination: "https://images.pexels.com/photos/4012134/pexels-photo-4012134.jpeg?auto=compress&cs=tinysrgb&w=1200",
    vegetative: "https://images.pexels.com/photos/175389/pexels-photo-175389.jpeg?auto=compress&cs=tinysrgb&w=1200",
    flowering: "https://images.pexels.com/photos/7128768/pexels-photo-7128768.jpeg?auto=compress&cs=tinysrgb&w=1200",
    harvest: "https://images.pexels.com/photos/175416/pexels-photo-175416.jpeg?auto=compress&cs=tinysrgb&w=1200",
  },
  Wheat: {
    seeding: "https://images.pexels.com/photos/1198507/pexels-photo-1198507.jpeg?auto=compress&cs=tinysrgb&w=1200",
    germination: "https://images.pexels.com/photos/4012134/pexels-photo-4012134.jpeg?auto=compress&cs=tinysrgb&w=1200",
    vegetative: "https://images.pexels.com/photos/21393/pexels-photo.jpg?auto=compress&cs=tinysrgb&w=1200",
    flowering: "https://images.pexels.com/photos/54084/wheat-wheat-field-cereal-ears-of-wheat-54084.jpeg?auto=compress&cs=tinysrgb&w=1200",
    harvest: "https://images.pexels.com/photos/2801939/pexels-photo-2801939.jpeg?auto=compress&cs=tinysrgb&w=1200",
  },
  Rice: {
    seeding: RiceS,
    germination: RiceG,
    vegetative: RiceV,
    flowering: RiceF,
    harvest: harvest,
  },
  Cotton: {
    seeding: "https://images.pexels.com/photos/1198507/pexels-photo-1198507.jpeg?auto=compress&cs=tinysrgb&w=1200",
    germination: "https://images.pexels.com/photos/4012134/pexels-photo-4012134.jpeg?auto=compress&cs=tinysrgb&w=1200",
    vegetative: "https://images.pexels.com/photos/2471038/pexels-photo-2471038.jpeg?auto=compress&cs=tinysrgb&w=1200",
    flowering: "https://images.pexels.com/photos/7128768/pexels-photo-7128768.jpeg?auto=compress&cs=tinysrgb&w=1200",
    harvest: "https://images.pexels.com/photos/3250610/pexels-photo-3250610.jpeg?auto=compress&cs=tinysrgb&w=1200",
  },
};

const genericLifecycleImages = {
  seeding: "https://images.pexels.com/photos/1198507/pexels-photo-1198507.jpeg?auto=compress&cs=tinysrgb&w=1200",
  germination: "https://images.pexels.com/photos/4012134/pexels-photo-4012134.jpeg?auto=compress&cs=tinysrgb&w=1200",
  vegetative: "https://images.pexels.com/photos/175389/pexels-photo-175389.jpeg?auto=compress&cs=tinysrgb&w=1200",
  flowering: "https://images.pexels.com/photos/7128768/pexels-photo-7128768.jpeg?auto=compress&cs=tinysrgb&w=1200",
  harvest: "https://images.pexels.com/photos/2801939/pexels-photo-2801939.jpeg?auto=compress&cs=tinysrgb&w=1200",
};

// Crop resources mapping (use search links to avoid wrong/random videos)
const cropResources = {
  "Wheat": {
    youtube: "https://www.youtube.com/results?search_query=wheat+cultivation+complete+guide",
    article: "https://en.wikipedia.org/wiki/Wheat",
    articleTitle: "Wheat Cultivation Guide"
  },
  "Rice": {
    youtube: "https://www.youtube.com/results?search_query=rice+farming+cultivation+guide",
    article: "https://en.wikipedia.org/wiki/Rice",
    articleTitle: "Rice Farming Techniques"
  },
  "Corn": {
    youtube: "https://www.youtube.com/results?search_query=maize+cultivation+guide",
    article: "https://en.wikipedia.org/wiki/Maize",
    articleTitle: "Corn/Maize Growing Guide"
  },
  "Cotton": {
    youtube: "https://www.youtube.com/results?search_query=cotton+cultivation+guide",
    article: "https://en.wikipedia.org/wiki/Cotton",
    articleTitle: "Cotton Cultivation Methods"
  },
  "Sugarcane": {
    youtube: "https://www.youtube.com/results?search_query=sugarcane+cultivation+guide",
    article: "https://en.wikipedia.org/wiki/Sugarcane",
    articleTitle: "Sugarcane Farming Guide"
  },
  "Soybean": {
    youtube: "https://www.youtube.com/results?search_query=soybean+cultivation+guide",
    article: "https://en.wikipedia.org/wiki/Soybean",
    articleTitle: "Soybean Production Guide"
  },
  "Barley": {
    youtube: "https://www.youtube.com/results?search_query=barley+cultivation+guide",
    article: "https://en.wikipedia.org/wiki/Barley",
    articleTitle: "Barley Cultivation"
  },
  "Millet": {
    youtube: "https://www.youtube.com/results?search_query=millet+cultivation+guide",
    article: "https://en.wikipedia.org/wiki/Millet",
    articleTitle: "Millet Growing Guide"
  },
  "Sorghum": {
    youtube: "https://www.youtube.com/results?search_query=sorghum+cultivation+guide",
    article: "https://en.wikipedia.org/wiki/Sorghum",
    articleTitle: "Sorghum Farming"
  },
  "Potato": {
    youtube: "https://www.youtube.com/results?search_query=potato+cultivation+guide",
    article: "https://en.wikipedia.org/wiki/Potato",
    articleTitle: "Potato Cultivation Guide"
  },
  "Tomato": {
    youtube: "https://www.youtube.com/results?search_query=tomato+cultivation+guide",
    article: "https://en.wikipedia.org/wiki/Tomato",
    articleTitle: "Tomato Growing Techniques"
  },
  "Onion": {
    youtube: "https://www.youtube.com/results?search_query=onion+cultivation+guide",
    article: "https://en.wikipedia.org/wiki/Onion",
    articleTitle: "Onion Farming Guide"
  },
  "Chili": {
    youtube: "https://www.youtube.com/results?search_query=chili+pepper+cultivation+guide",
    article: "https://en.wikipedia.org/wiki/Chili_pepper",
    articleTitle: "Chili Pepper Cultivation"
  },
  "Turmeric": {
    youtube: "https://www.youtube.com/results?search_query=turmeric+cultivation+guide",
    article: "https://en.wikipedia.org/wiki/Turmeric",
    articleTitle: "Turmeric Growing Guide"
  },
  "Ginger": {
    youtube: "https://www.youtube.com/results?search_query=ginger+cultivation+guide",
    article: "https://en.wikipedia.org/wiki/Ginger",
    articleTitle: "Ginger Cultivation Methods"
  },
  "Mango": {
    youtube: "https://www.youtube.com/results?search_query=mango+cultivation+guide",
    article: "https://en.wikipedia.org/wiki/Mango",
    articleTitle: "Mango Cultivation"
  },
  "Banana": {
    youtube: "https://www.youtube.com/results?search_query=banana+cultivation+guide",
    article: "https://en.wikipedia.org/wiki/Banana",
    articleTitle: "Banana Cultivation"
  },
  "Apple": {
    youtube: "https://www.youtube.com/results?search_query=apple+orchard+management+guide",
    article: "https://en.wikipedia.org/wiki/Apple",
    articleTitle: "Apple Orchard Basics"
  },
  "Coconut": {
    youtube: "https://www.youtube.com/results?search_query=coconut+cultivation+guide",
    article: "https://en.wikipedia.org/wiki/Coconut",
    articleTitle: "Coconut Cultivation"
  },
  "Others": {
    youtube: "",
    article: "",
    articleTitle: ""
  }
};

// Stage timing (range, in days) to compute "next stage starts in X–Y days"
const defaultStageDurations = {
  seeding: [4, 6],
  germination: [7, 10],
  vegetative: [20, 30],
  flowering: [25, 35],
  harvest: [30, 45],
};

const cropStageDurationsByName = {
  Rice: { seeding: [4, 6], germination: [10, 14], vegetative: [20, 30], flowering: [25, 35], harvest: [30, 45] },
  Wheat: { seeding: [4, 6], germination: [7, 10], vegetative: [25, 35], flowering: [20, 28], harvest: [30, 40] },
  Corn: { seeding: [4, 6], germination: [7, 10], vegetative: [25, 35], flowering: [18, 25], harvest: [30, 45] },
  Cotton: { seeding: [4, 7], germination: [7, 12], vegetative: [30, 45], flowering: [25, 35], harvest: [40, 60] },
  Sugarcane: { seeding: [5, 8], germination: [10, 16], vegetative: [45, 75], flowering: [0, 0], harvest: [150, 240] },
};

function dayDiffFromStart(startDate) {
  try {
    const start = new Date(startDate);
    const today = new Date();
    start.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);
    return Math.max(0, Math.floor((today - start) / 86400000));
  } catch {
    return 0;
  }
}

function getStageCountdown({ cropName, currentStage, daysSinceStart }) {
  const dur = cropStageDurationsByName[cropName] || defaultStageDurations;
  const stages = ["seeding", "germination", "vegetative", "flowering", "harvest"];
  const idx = Math.max(0, stages.indexOf(currentStage || "seeding"));
  const currentKey = stages[idx];
  const nextKey = stages[idx + 1] || null;
  const curRange = dur[currentKey] || defaultStageDurations[currentKey];
  const minStart = stages.slice(0, idx).reduce((a, s) => a + (dur[s] || defaultStageDurations[s])[0], 0);
  const maxStart = stages.slice(0, idx).reduce((a, s) => a + (dur[s] || defaultStageDurations[s])[1], 0);
  const minEnd = minStart + curRange[0];
  const maxEnd = maxStart + curRange[1];
  const startedAgo = Math.max(0, daysSinceStart - minStart);
  const remMin = Math.max(0, minEnd - daysSinceStart);
  const remMax = Math.max(0, maxEnd - daysSinceStart);
  return {
    currentKey,
    nextKey,
    stageRange: curRange,
    startedAgo,
    remainingRange: [remMin, remMax],
  };
}

const CurrentCrop = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);
  const [currentCrops, setCurrentCrops] = useState([]);
  const [selectedCropId, setSelectedCropId] = useState(null);
  const [currentCrop, setCurrentCrop] = useState(null);
  const [todayGuidance, setTodayGuidance] = useState(null);
  const [weatherForecast, setWeatherForecast] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [showOngoingPanel, setShowOngoingPanel] = useState(false);
  const [ongoingSummaries, setOngoingSummaries] = useState([]);
  const [showStartForm, setShowStartForm] = useState(false);
  const [formData, setFormData] = useState({
    cropName: "",
    customCropName: "",
    fieldSize: "",
    landName: "",
    location: null,
    startDate: new Date().toISOString().split("T")[0],
    expectedHarvestDate: "",
  });
  const [showCompleteForm, setShowCompleteForm] = useState(false);
  const [completeForm, setCompleteForm] = useState({
    finalYield: "",
    marketPrice: "",
    totalInvestment: "",
  });

  useEffect(() => {
    initLoad();
  }, []);

  const initLoad = async () => {
    setPageLoading(true);
    try {
      await loadCurrentCrop();
    } finally {
      setPageLoading(false);
    }
  };

  const loadCurrentCrop = async () => {
    try {
      const data = await apiGet("/api/current-crop");
      const crops = data.currentCrops || (data.currentCrop ? [data.currentCrop] : []);
      setCurrentCrops(crops);

      const preferred =
        (selectedCropId && crops.find((c) => c._id === selectedCropId)) || data.currentCrop || crops[0] || null;
      setCurrentCrop(preferred);
      setSelectedCropId(preferred?._id || null);

      if (preferred?._id) {
        await loadTodayGuidance(preferred._id, preferred);
      } else {
        setTodayGuidance(null);
      }

      await Promise.all([loadWeatherForecast(), loadNotifications()]);
    } catch (e) {
      console.error("Load crop error", e);
    }
  };

  const loadNotifications = async () => {
    try {
      const data = await apiGet("/api/notifications");
      setNotifications(data.notifications || []);
    } catch (e) {
      console.error("Load notifications error", e);
    }
  };

  const loadOngoingSummaries = async () => {
    try {
      const data = await apiGet("/api/summary");
      const cropId = currentCrop?._id;
      if (!cropId) {
        setOngoingSummaries([]);
        return;
      }
      const filtered = (data.summaries || []).filter(
        (s) => s.metadata?.cropId === cropId && (s.featureType === "Crops" || s.featureType === "Revenue"),
      );
      setOngoingSummaries(filtered);
    } catch (e) {
      console.error("Load ongoing summaries error", e);
    }
  };

  const loadTodayGuidance = async (cropId, cropSnapshot) => {
    try {
      const data = await apiGet(`/api/current-crop/today?cropId=${encodeURIComponent(cropId)}`);
      setTodayGuidance(data);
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
      setShowStartForm(false);
      toast({ title: "Cultivation Started!", description: `Started tracking ${cropNameToUse}` });
      await loadCurrentCrop();
      if (data?.currentCrop?._id) {
        setSelectedCropId(data.currentCrop._id);
        setCurrentCrop(data.currentCrop);
        await loadTodayGuidance(data.currentCrop._id, data.currentCrop);
      }
    } catch (e) {
      toast({ title: "Error", description: e?.message || "Failed to start cultivation", variant: "destructive" });
    }
    setIsLoading(false);
  };

  const handleUpdateStage = async (stage) => {
    try {
      await apiPost("/api/current-crop/stage", { stage, cropId: selectedCropId || currentCrop?._id });
      await loadCurrentCrop();
      toast({ title: "Stage Updated", description: `Crop stage updated to ${stage}` });
    } catch (e) {
      toast({ title: "Error", description: "Failed to update stage", variant: "destructive" });
    }
  };

  const handleCompleteSubmit = async (e) => {
    e.preventDefault();

    const finalYield = parseFloat(completeForm.finalYield);
    const marketPrice = parseFloat(completeForm.marketPrice);
    const totalInvestment = parseFloat(completeForm.totalInvestment);

    if (!finalYield || !marketPrice || !totalInvestment) {
      toast({
        title: "Missing details",
        description: "Please enter final yield, market price, and total investment.",
        variant: "destructive",
      });
      return;
    }

    try {
      const data = await apiPost("/api/current-crop/complete", {
        finalYield,
        marketPrice,
        totalInvestment,
        cropId: selectedCropId || currentCrop?._id,
      });
      setCurrentCrop(data.currentCrop);
      setShowCompleteForm(false);
      toast({
        title: "Cultivation Completed!",
        description: "Scroll down to view Profit & Loss analysis.",
      });
    } catch (e) {
      toast({
        title: "Error",
        description: "Failed to complete cultivation",
        variant: "destructive",
      });
    }
  };

  const getStageProgress = () => {
    const stages = ["seeding", "germination", "vegetative", "flowering", "harvest"];
    const currentIndex = stages.indexOf(currentCrop?.currentStage || "seeding");
    return ((currentIndex + 1) / stages.length) * 100;
  };

  const profitStatus = useMemo(() => {
    if (!currentCrop || typeof currentCrop.profit !== "number") return "neutral";
    const profit = currentCrop.profit;
    const investment = currentCrop.totalInvestment || 1;
    const ratio = profit / investment;

    if (profit > 0 && ratio >= 0.25) return "high-profit";
    if (profit > 0) return "moderate-profit";
    if (profit === 0) return "neutral";
    return "loss";
  }, [currentCrop]);

  const currentLifecycleKey = useMemo(
    () => currentCrop?.currentStage || todayGuidance?.currentStage || "seeding",
    [currentCrop?.currentStage, todayGuidance?.currentStage],
  );

  const daysSinceStart = useMemo(() => {
    if (typeof todayGuidance?.daysSinceStart === "number") return todayGuidance.daysSinceStart;
    return dayDiffFromStart(currentCrop?.startDate);
  }, [todayGuidance?.daysSinceStart, currentCrop?.startDate]);

  const stageCountdown = useMemo(() => {
    return getStageCountdown({
      cropName: currentCrop?.cropName,
      currentStage: currentLifecycleKey,
      daysSinceStart,
    });
  }, [currentCrop?.cropName, currentLifecycleKey, daysSinceStart]);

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

  if (pageLoading) {
    return (
      <div className="min-h-screen bg-background">
        <DashboardHeader title="Current Crop" subtitle="Loading your crop details..." />
        <div className="p-6 flex items-center justify-center">
          <div className="w-full max-w-md rounded-2xl border bg-card p-6 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <Sprout className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <p className="font-semibold">Preparing your dashboard</p>
                <p className="text-sm text-muted-foreground">Fetching weather, lifecycle, and alerts…</p>
              </div>
              <div className="w-8 h-8 border-4 border-primary/30 border-t-primary rounded-full animate-spin" />
            </div>
            <div className="mt-5 h-2 w-full rounded-full bg-secondary overflow-hidden">
              <div className="h-full w-1/2 bg-gradient-to-r from-emerald-500 to-green-700 animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (showStartForm) {
    return (
      <div className="min-h-screen bg-background">
        <DashboardHeader title="Start Cultivation" subtitle="Begin tracking your crop" />
        <div className="p-4 lg:p-6 max-w-2xl mx-auto">
          <Card className="bg-gradient-to-br from-green-50 to-yellow-50">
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
                  <Label>Land / Location Name (Optional)</Label>
                  <Input
                    placeholder="e.g., North Field, Near River, Plot 2"
                    value={formData.landName}
                    onChange={(e) => setFormData({ ...formData, landName: e.target.value })}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Crop Location (for crop-specific weather)</Label>
                  <LocationPicker
                    value={formData.location}
                    onChange={(loc) => setFormData({ ...formData, location: loc })}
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
        {!currentCrop.isCompleted && (
          <div className="mb-4 flex justify-end">
            <button
              onClick={async () => {
                await loadOngoingSummaries();
                setShowOngoingPanel(true);
              }}
              className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-100 text-amber-800 text-xs font-medium border border-amber-200 shadow-sm"
            >
              <span className="inline-block h-2 w-2 rounded-full bg-amber-500" />
              Ongoing
            </button>
          </div>
        )}

        {/* Multi-crop manager */}
        {currentCrops.length > 0 && (
          <Card className="mb-6">
            <CardHeader>
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <CardTitle className="flex items-center gap-2">
                  <Sprout className="w-5 h-5 text-primary" />
                  My Active Crops
                </CardTitle>
                <Button onClick={() => setShowStartForm(true)} disabled={currentCrops.length >= 3}>
                  Add Crop
                </Button>
              </div>
              <p className="text-sm text-muted-foreground">
                Manage up to 3 crops from different lands. Select a crop to view and update details.
              </p>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {currentCrops.map((c) => {
                  const unreadForCrop = notifications.filter((n) => n.cropId === c._id && !n.read).length;
                  const isSelected = (selectedCropId || currentCrop?._id) === c._id;
                  const stageLabel = (c.currentStage || "seeding");
                  return (
                    <button
                      key={c._id}
                      onClick={async () => {
                        setSelectedCropId(c._id);
                        setCurrentCrop(c);
                        await loadTodayGuidance(c._id, c);
                      }}
                      className={`text-left rounded-2xl border p-4 transition-colors ${
                        isSelected ? "border-primary bg-primary/5" : "border-border hover:bg-secondary/40"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-semibold truncate">{c.cropName}</p>
                          <p className="text-xs text-muted-foreground truncate">
                            {c.landName || c.location?.name || "Land not set"}
                          </p>
                        </div>
                        {unreadForCrop > 0 && (
                          <span className="shrink-0 px-2 py-0.5 text-[10px] font-medium bg-destructive text-destructive-foreground rounded-full">
                            {unreadForCrop} alerts
                          </span>
                        )}
                      </div>
                      <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
                        <div className="rounded-xl bg-secondary/50 p-2">
                          <p className="text-[10px] text-muted-foreground">Stage</p>
                          <p className="font-medium capitalize">{stageLabel}</p>
                        </div>
                        <div className="rounded-xl bg-secondary/50 p-2">
                          <p className="text-[10px] text-muted-foreground">Profit/Loss</p>
                          <p className="font-medium">{typeof c.profit === "number" ? `₹${c.profit.toLocaleString()}` : "—"}</p>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
              {currentCrops.length >= 3 && (
                <p className="mt-3 text-xs text-muted-foreground">
                  You’ve reached the maximum (3) active crops. Complete a crop to add a new one.
                </p>
              )}
            </CardContent>
          </Card>
        )}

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
                    {["seeding", "germination", "vegetative", "flowering", "harvest"].map(
                      (stage) => (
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
                      ),
                    )}
                  </div>

                  <div className="rounded-xl border bg-secondary/30 p-3">
                    <div className="flex items-center justify-between gap-3 flex-wrap">
                      <p className="text-sm font-semibold capitalize">
                        Now: {stageCountdown.currentKey}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Typical duration: {stageCountdown.stageRange[0]}–{stageCountdown.stageRange[1]} days
                      </p>
                    </div>
                    {stageCountdown.nextKey ? (
                      <p className="mt-1 text-sm text-emerald-900">
                        Next stage <span className="font-semibold capitalize">{stageCountdown.nextKey}</span>{" "}
                        starts in{" "}
                        <span className="font-semibold">
                          {stageCountdown.remainingRange[0]}–{stageCountdown.remainingRange[1]} days
                        </span>{" "}
                        (updates daily).
                      </p>
                    ) : (
                      <p className="mt-1 text-sm text-emerald-900">
                        Final stage reached. Monitor maturity and plan harvesting.
                      </p>
                    )}
                    <p className="mt-1 text-xs text-muted-foreground">
                      Started ~{stageCountdown.startedAgo} days ago in this stage.
                    </p>
                  </div>

                  {/* Visual lifecycle images directly below Crop Lifecycle */}
                  <div className="pt-3 border-t border-border">
                    <p className="text-xs text-muted-foreground mb-2">
                      Visual guide for each growth stage
                    </p>
                    <div className="flex gap-4 overflow-x-auto pb-2 pr-1 snap-x snap-mandatory">
                      {baseLifecycleStages.map((stage) => {
                        const cropImages = currentCrop ? cropLifecycleImagesByName[currentCrop.cropName] : null;
                        const imageUrl =
                          cropImages?.[stage.key] || genericLifecycleImages[stage.key];
                        const isActive = currentLifecycleKey === stage.key;
                        return (
                          <div
                            key={stage.key}
                            className={`min-w-[260px] md:min-w-[320px] flex-shrink-0 snap-start rounded-xl border bg-card shadow-sm overflow-hidden transition-transform ${
                              isActive ? "border-primary shadow-green scale-[1.01]" : "border-border"
                            }`}
                          >
                            <div className="h-36 w-full overflow-hidden bg-secondary">
                              <img
                                src={imageUrl}
                                alt={stage.label}
                                className="h-full w-full object-cover"
                                loading="lazy"
                                onError={(e) => {
                                  e.currentTarget.onerror = null;
                                  e.currentTarget.src =
                                    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='1200' height='600'%3E%3Cdefs%3E%3ClinearGradient id='g' x1='0' x2='1'%3E%3Cstop stop-color='%2316a34a'/%3E%3Cstop offset='1' stop-color='%23065f46'/%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='1200' height='600' fill='url(%23g)'/%3E%3Ctext x='50%25' y='50%25' font-size='42' fill='white' text-anchor='middle' dominant-baseline='middle'%3EImage unavailable%3C/text%3E%3C/svg%3E";
                                }}
                              />
                            </div>
                            <div className="p-3 space-y-1.5">
                              <div className="flex items-center gap-2">
                                <span
                                  className={`h-2 w-2 rounded-full ${
                                    isActive ? "bg-primary" : "bg-muted-foreground/40"
                                  }`}
                                />
                                <p
                                  className={`text-sm font-semibold ${
                                    isActive ? "text-primary" : "text-foreground"
                                  }`}
                                >
                                  {stage.label}
                                </p>
                              </div>
                              <p className="text-xs text-muted-foreground leading-snug">
                                {stage.description}
                              </p>
                            </div>
                          </div>
                        );
                      })}
                    </div>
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
                  <p className="font-semibold">{daysSinceStart} days</p>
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
              <Card
                className={`border-0 text-primary-foreground bg-gradient-to-br ${
                  profitStatus === "high-profit"
                    ? "from-emerald-600 via-green-600 to-emerald-800 shadow-green"
                    : profitStatus === "moderate-profit"
                    ? "from-green-500 via-lime-500 to-emerald-600"
                    : profitStatus === "neutral"
                    ? "from-slate-500 via-slate-600 to-slate-700"
                    : "from-red-600 via-amber-500 to-rose-700"
                }`}
              >
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>Profit &amp; Loss Prediction</span>
                    <TrendingUp className="w-5 h-5 opacity-80" />
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-xs/relaxed opacity-80">Total Investment</p>
                      <p className="text-lg font-semibold">
                        ₹{currentCrop.totalInvestment?.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs/relaxed opacity-80">Total Revenue</p>
                      <p className="text-lg font-semibold">
                        ₹{currentCrop.totalRevenue?.toLocaleString()}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs/relaxed opacity-80">Final Yield</p>
                      <p className="text-lg font-semibold">
                        {currentCrop.finalYield} quantity
                      </p>
                    </div>
                    <div>
                      <p className="text-xs/relaxed opacity-80">Market Price</p>
                      <p className="text-lg font-semibold">
                        ₹{currentCrop.marketPrice}/quantity
                      </p>
                    </div>
                  </div>

                  <div className="pt-4 border-t border-white/20">
                    <p className="text-xs/relaxed opacity-80 mb-1">Net Result</p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-baseline gap-2">
                        <span
                          className={`text-3xl font-extrabold ${
                            currentCrop.profit > 0
                              ? "text-emerald-100"
                              : currentCrop.profit < 0
                              ? "text-rose-100"
                              : "text-slate-100"
                          }`}
                        >
                          {currentCrop.profit >= 0 ? "+" : "-"}₹
                          {Math.abs(currentCrop.profit || 0).toLocaleString()}
                        </span>
                      </div>
                      <div className="text-right text-xs opacity-90">
                        {profitStatus === "high-profit" && (
                          <span>Excellent profitability this season.</span>
                        )}
                        {profitStatus === "moderate-profit" && (
                          <span>Good profit with scope for optimization.</span>
                        )}
                        {profitStatus === "neutral" && (
                          <span>Break-even outcome. Review cost efficiencies.</span>
                        )}
                        {profitStatus === "loss" && (
                          <span>Loss recorded. Consider revising crop plan next season.</span>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {!currentCrop.isCompleted && (
              <Card>
                <CardHeader>
                  <CardTitle>Complete Cultivation</CardTitle>
                </CardHeader>
                <CardContent>
                  {!showCompleteForm ? (
                    <Button
                      onClick={() => setShowCompleteForm(true)}
                      variant="outline"
                      className="w-full"
                    >
                      Complete Cultivation
                    </Button>
                  ) : (
                    <form onSubmit={handleCompleteSubmit} className="space-y-4">
                      <div className="grid grid-cols-1 gap-3">
                        <div className="space-y-1.5">
                          <Label>Final Yield (quantity)</Label>
                          <Input
                            type="number"
                            step="0.1"
                            min="0"
                            value={completeForm.finalYield}
                            onChange={(e) =>
                              setCompleteForm({ ...completeForm, finalYield: e.target.value })
                            }
                            placeholder="e.g., 45"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label>Market Price per quantity (₹)</Label>
                          <Input
                            type="number"
                            step="0.1"
                            min="0"
                            value={completeForm.marketPrice}
                            onChange={(e) =>
                              setCompleteForm({ ...completeForm, marketPrice: e.target.value })
                            }
                            placeholder="e.g., 3200"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label>Total Investment (₹)</Label>
                          <Input
                            type="number"
                            step="0.1"
                            min="0"
                            value={completeForm.totalInvestment}
                            onChange={(e) =>
                              setCompleteForm({
                                ...completeForm,
                                totalInvestment: e.target.value,
                              })
                            }
                            placeholder="e.g., 95000"
                          />
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <Button type="submit" className="flex-1">
                          Save &amp; Complete
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          className="flex-1"
                          onClick={() => {
                            setShowCompleteForm(false);
                            setCompleteForm({
                              finalYield: "",
                              marketPrice: "",
                              totalInvestment: "",
                            });
                          }}
                        >
                          Cancel
                        </Button>
                      </div>
                    </form>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Crop Lifecycle Visual Guide */}
            
          </motion.div>
        </div>
      </div>
      {showOngoingPanel && (
        <div className="fixed inset-0 z-50 bg-black/30 flex items-start justify-center px-3 py-4 overflow-y-auto">
          <div className="w-full max-w-4xl md:w-[80vw] bg-card rounded-2xl shadow-xl p-6 max-h-[85vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-100 text-amber-800 text-xs font-bold">
                  !
                </span>
                Ongoing Details – {currentCrop.cropName}
              </h3>
              <button
                onClick={() => setShowOngoingPanel(false)}
                className="text-sm text-muted-foreground hover:text-foreground"
              >
                Close
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-3">
                <h4 className="text-sm font-semibold">Day-by-day activities</h4>
                {currentCrop.dailyLogs && currentCrop.dailyLogs.length > 0 ? (
                  <ul className="space-y-2 text-xs text-muted-foreground">
                    {currentCrop.dailyLogs
                      .slice()
                      .sort((a, b) => new Date(a.date) - new Date(b.date))
                      .map((log, idx) => (
                        <li
                          key={idx}
                          className="rounded-lg border border-border px-3 py-2 bg-secondary/40"
                        >
                          <div className="font-medium text-foreground">
                            {new Date(log.date).toLocaleDateString()}
                          </div>
                          <div>
                            Weather: {log.weather?.temperature?.toFixed?.(1) || log.weather?.temperature || "--"}°C,{" "}
                            {log.weather?.rainfall ?? 0}mm rain
                          </div>
                          {log.notes && <div>Notes: {log.notes}</div>}
                        </li>
                      ))}
                  </ul>
                ) : (
                  <p className="text-xs text-muted-foreground">
                    Daily activity logs will appear here as your crop progresses.
                  </p>
                )}
              </div>
              <div className="space-y-3">
                <h4 className="text-sm font-semibold">Alerts & stage progress</h4>
                <div className="space-y-2 text-xs text-muted-foreground">
                  <div className="rounded-lg border border-border px-3 py-2 bg-secondary/40">
                    <p className="font-medium text-foreground mb-1">Summaries</p>
                    {ongoingSummaries.length === 0 ? (
                      <p>No linked summaries yet.</p>
                    ) : (
                      <ul className="space-y-1">
                        {ongoingSummaries.map((s) => (
                          <li key={s._id}>
                            <span className="font-semibold">{s.featureType}:</span> {s.title}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <div className="rounded-lg border border-border px-3 py-2 bg-secondary/40">
                    <p className="font-medium text-foreground mb-1">Recent alerts for this crop</p>
                    {notifications.filter((n) => n.cropId === currentCrop._id).length === 0 ? (
                      <p>No crop-specific alerts yet.</p>
                    ) : (
                      <ul className="space-y-1">
                        {notifications
                          .filter((n) => n.cropId === currentCrop._id)
                          .slice(0, 5)
                          .map((n, idx) => (
                            <li key={idx}>
                              <span className="font-semibold">{n.title}:</span> {n.message}
                            </li>
                          ))}
                      </ul>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CurrentCrop;
