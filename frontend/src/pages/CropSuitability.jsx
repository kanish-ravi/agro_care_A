import { useState } from "react";
import { motion } from "framer-motion";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sprout, Leaf, Droplets, CheckCircle, Sparkles, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiPost } from "@/lib/api";
import LocationPicker from "@/components/LocationPicker";
import { useAuth } from "@/contexts/AuthContext";
import { CROP_OPTIONS_WITH_OTHERS } from "@/constants/crops";

const soilTypes = ["Sandy", "Loamy", "Clay", "Silt", "Peaty", "Chalky"];
const seasons = ["Summer", "Winter", "Monsoon", "Spring", "Autumn"];
const cropOptions = CROP_OPTIONS_WITH_OTHERS;

const CropSuitability = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [recommendations, setRecommendations] = useState([]);
  const [location, setLocation] = useState(user?.location || null);
  const [formData, setFormData] = useState({
    soilTexture: "",
    season: "",
    cropType: "",
    customCropType: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cropNameToUse =
      formData.cropType === "Others" ? formData.customCropType : formData.cropType;

    if (!cropNameToUse || cropNameToUse.trim() === "") {
      toast({
        title: "Crop Required",
        description: "Please select or enter a crop type",
        variant: "destructive",
      });
      return;
    }

    if (!location || !location.lat || !location.lon) {
      toast({ title: "Location Required", description: "Please select or enter your location", variant: "destructive" });
      return;
    }

    setIsLoading(true);
    try {
      const data = await apiPost("/api/crop-recommendation", {
        locationName: location.name,
        lat: location.lat,
        lon: location.lon,
        soilType: formData.soilTexture,
        season: formData.season,
         preferredCrop: cropNameToUse,
      });
      setRecommendations(data?.recommendations || []);
      toast({ title: "Analysis Complete!", description: "AI has analyzed your farm conditions with real-time data." });

      // Auto-save summary
      try {
        const topCrop = data?.recommendations?.[0];
        const summaryContent = `Location: ${location.name}\nSoil Texture: ${
          formData.soilTexture || "Not specified"
        }\nSeason: ${formData.season || "Not specified"}\nPreferred Crop: ${
          cropNameToUse || "Not specified"
        }\n\nTop Recommendation: ${
          topCrop?.name || "N/A"
        }\nSuitability Score: ${topCrop?.score ?? "N/A"}\nExpected Yield: ${
          topCrop?.expectedYield || "N/A"
        }\nWater Requirement: ${
          topCrop?.waterRequirement || "N/A"
        }\n\nOther Recommended Crops:\n${
          (data?.recommendations || [])
            .slice(1)
            .map((c) => `- ${c.name} (${c.score}%)`)
            .join("\n") || "None"
        }`;

        await apiPost("/api/summary", {
          featureType: "Crop Suitability",
          title: `Crop Suitability - ${location.name}`,
          content: summaryContent,
          metadata: {
            location: location.name,
            soilTexture: formData.soilTexture,
            season: formData.season,
            preferredCrop: cropNameToUse,
          },
        });
      } catch (summaryErr) {
        console.error("Failed to save crop suitability summary", summaryErr);
      }
    } catch (err) {
      toast({ title: "Error", description: err?.message || "Failed to get recommendations", variant: "destructive" });
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader title="Crop Suitability" subtitle="Find the best crops for your land conditions" />
      <div className="page-shell">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            className="h-full flex flex-col"
          >
            <Card className="h-full flex flex-col bg-gradient-to-br from-green-50 to-yellow-50">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sprout className="w-5 h-5 text-primary" /> Enter Farm Details
                </CardTitle>
              </CardHeader>
              <CardContent className="flex-1">
                <form onSubmit={handleSubmit} className="space-y-5">
                  <LocationPicker value={location} onChange={setLocation} />

                  <div className="space-y-2">
                    <Label>Crop Type</Label>
                    <Select
                      value={formData.cropType}
                      onValueChange={(v) =>
                        setFormData({ ...formData, cropType: v, customCropType: "" })
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select crop" />
                      </SelectTrigger>
                      <SelectContent>
                        {cropOptions.map((c) => (
                          <SelectItem key={c} value={c}>
                            {c}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {formData.cropType === "Others" && (
                      <Input
                        placeholder="Enter custom crop name"
                        value={formData.customCropType}
                        onChange={(e) =>
                          setFormData({ ...formData, customCropType: e.target.value })
                        }
                        required
                      />
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label>Soil Texture (Optional)</Label>
                    <Select value={formData.soilTexture} onValueChange={(v) => setFormData({ ...formData, soilTexture: v })}>
                      <SelectTrigger><SelectValue placeholder="Select soil type" /></SelectTrigger>
                      <SelectContent>{soilTypes.map((t) => <SelectItem key={t} value={t.toLowerCase()}>{t}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label>Season (Optional)</Label>
                    <Select value={formData.season} onValueChange={(v) => setFormData({ ...formData, season: v })}>
                      <SelectTrigger><SelectValue placeholder="Select season" /></SelectTrigger>
                      <SelectContent>{seasons.map((s) => <SelectItem key={s} value={s.toLowerCase()}>{s}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>

                  <Button type="submit" className="w-full bg-primary hover:bg-primary/90" disabled={isLoading}>
                    {isLoading ? (
                      <span className="flex items-center gap-2"><div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />Analyzing...</span>
                    ) : (
                      <span className="flex items-center gap-2"><Sparkles className="w-4 h-4" />Get AI Recommendations</span>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.2 }}>
            <Card className="h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2"><Leaf className="w-5 h-5 text-primary" /> Recommended Crops</CardTitle>
              </CardHeader>
              <CardContent>
                {recommendations.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="w-20 h-20 rounded-full bg-secondary flex items-center justify-center mx-auto mb-4">
                      <Sprout className="w-10 h-10 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-medium text-foreground mb-2">No Analysis Yet</h3>
                    <p className="text-muted-foreground">Select your location and click analyze to get AI-powered crop recommendations with proof links.</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {recommendations.map((crop, index) => (
                      <motion.div key={crop.name} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: index * 0.1 }}
                        className="p-4 rounded-xl border border-border hover:border-primary/30 hover:shadow-md transition-all">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                              <Leaf className="w-5 h-5 text-primary" />
                            </div>
                            <div>
                              <h4 className="font-semibold text-foreground">{crop.name}</h4>
                              <p className="text-xs text-muted-foreground">Suitability Score: {crop.score}%</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-2xl font-bold text-primary">{crop.score}%</div>
                            <div className="text-xs text-muted-foreground">Score</div>
                          </div>
                        </div>

                        <div className="space-y-2 mt-3 pt-3 border-t border-border">
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div><span className="text-muted-foreground">Yield:</span> <span className="font-medium">{crop.expectedYield}</span></div>
                            <div><span className="text-muted-foreground">Water:</span> <span className="font-medium">{crop.waterRequirement}</span></div>
                            <div><span className="text-muted-foreground">Period:</span> <span className="font-medium">{crop.growingPeriod}</span></div>
                            <div><span className="text-muted-foreground">Profit:</span> <span className="font-medium text-success">{crop.profitEstimate}</span></div>
                          </div>
                          <div className="text-sm"><span className="text-muted-foreground">Soil:</span> <span className="font-medium">{crop.soilSuitability}</span></div>
                        </div>

                        {crop.proofLinks && crop.proofLinks.length > 0 && (
                          <div className="mt-3 pt-3 border-t border-border">
                            <p className="text-xs font-medium text-muted-foreground mb-2">Proof Links:</p>
                            <div className="flex flex-wrap gap-2">
                              {crop.proofLinks.map((link, i) => (
                                <a
                                  key={i}
                                  href={link}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-xs text-primary hover:underline flex items-center gap-1"
                                >
                                  {link.includes("wikipedia") ? "Wikipedia" : link.includes("fao") ? "FAO" : link.includes("icar") ? "ICAR" : "Gov"}
                                  <ExternalLink className="w-3 h-3" />
                                </a>
                              ))}
                            </div>
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default CropSuitability;
