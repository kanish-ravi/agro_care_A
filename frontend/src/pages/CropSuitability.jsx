import { useState } from "react";
import { motion } from "framer-motion";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sprout, Leaf, Droplets, MapPin, CheckCircle, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiPost } from "@/lib/api";

const soilTypes = ["Sandy", "Loamy", "Clay", "Silt", "Peaty", "Chalky"];
const seasons = ["Summer", "Winter", "Monsoon", "Spring", "Autumn"];
const waterOptions = ["Abundant", "Moderate", "Limited", "Rain-fed only"];
const previousCrops = ["Rice", "Wheat", "Corn", "Cotton", "Sugarcane", "None"];

const CropSuitability = () => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [recommendations, setRecommendations] = useState([]);
  const [formData, setFormData] = useState({
    soilTexture: "", previousCrop: "", waterAvailability: "", season: "", location: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const data = await apiPost("/api/ai/crop-advisor", { type: "crop-suitability", data: formData });
      setRecommendations(data?.recommendations || []);
      toast({ title: "Analysis Complete!", description: "AI has analyzed your farm conditions." });
    } catch (err) {
      toast({ title: "Error", description: err?.message || "Failed to get recommendations", variant: "destructive" });
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader title="Crop Suitability" subtitle="Find the best crops for your land conditions" />
      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sprout className="w-5 h-5 text-primary" /> Enter Farm Details
                </CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-2">
                    <Label>Soil Texture</Label>
                    <Select value={formData.soilTexture} onValueChange={(v) => setFormData({ ...formData, soilTexture: v })}>
                      <SelectTrigger><SelectValue placeholder="Select soil type" /></SelectTrigger>
                      <SelectContent>{soilTypes.map((t) => <SelectItem key={t} value={t.toLowerCase()}>{t}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Previous Crop</Label>
                    <Select value={formData.previousCrop} onValueChange={(v) => setFormData({ ...formData, previousCrop: v })}>
                      <SelectTrigger><SelectValue placeholder="Select previous crop" /></SelectTrigger>
                      <SelectContent>{previousCrops.map((c) => <SelectItem key={c} value={c.toLowerCase()}>{c}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Water Availability</Label>
                    <Select value={formData.waterAvailability} onValueChange={(v) => setFormData({ ...formData, waterAvailability: v })}>
                      <SelectTrigger><SelectValue placeholder="Select water availability" /></SelectTrigger>
                      <SelectContent>{waterOptions.map((o) => <SelectItem key={o} value={o.toLowerCase()}>{o}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Season</Label>
                    <Select value={formData.season} onValueChange={(v) => setFormData({ ...formData, season: v })}>
                      <SelectTrigger><SelectValue placeholder="Select season" /></SelectTrigger>
                      <SelectContent>{seasons.map((s) => <SelectItem key={s} value={s.toLowerCase()}>{s}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>Location</Label>
                    <div className="relative">
                      <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input placeholder="Enter your location" className="pl-10" value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} />
                    </div>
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
                    <p className="text-muted-foreground">Fill in your farm details and click analyze to get AI-powered crop recommendations.</p>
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
                              <p className="text-xs text-muted-foreground">Best for {crop.season}</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-2xl font-bold text-primary">{crop.score}%</div>
                            <div className="text-xs text-muted-foreground">Suitability</div>
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-3 mt-3 pt-3 border-t border-border">
                          <div className="flex items-center gap-2 text-sm">
                            <CheckCircle className="w-4 h-4 text-success" />
                            <span className="text-muted-foreground">{crop.fertilizer}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm">
                            <Droplets className="w-4 h-4 text-info" />
                            <span className="text-muted-foreground">{crop.waterNeed} water</span>
                          </div>
                        </div>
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
