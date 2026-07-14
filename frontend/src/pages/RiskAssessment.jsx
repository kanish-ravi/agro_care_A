import { useState } from "react";
import { motion } from "framer-motion";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Cloud, Thermometer, Droplet, Wind, AlertTriangle, CheckCircle, Calendar, Sparkles } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiPost } from "@/lib/api";
import LocationPicker from "@/components/LocationPicker";
import { useAuth } from "@/contexts/AuthContext";
import { CROP_OPTIONS_WITH_OTHERS } from "@/constants/crops";

const cropTypes = CROP_OPTIONS_WITH_OTHERS;

const RiskAssessment = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [location, setLocation] = useState(user?.location || null);
  const [formData, setFormData] = useState({
    cropType: "",
    customCropType: "",
    sowingDate: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cropNameToUse = formData.cropType === "Others" ? formData.customCropType : formData.cropType;
    if (!cropNameToUse || cropNameToUse.trim() === "") {
      toast({ title: "Error", description: "Please select or enter a crop type", variant: "destructive" });
      return;
    }

    if (!location || !location.lat || !location.lon) {
      toast({ title: "Location Required", description: "Please select or enter your location", variant: "destructive" });
      return;
    }

    setIsLoading(true);
    try {
      const payload = {
        ...formData,
        cropType: cropNameToUse,
        locationName: location.name,
        lat: location.lat,
        lon: location.lon,
      };

      const data = await apiPost("/api/ai/crop-advisor", { type: "risk-assessment", data: payload });
      setResult(data);
      toast({ title: "Risk Assessment Complete!", description: "Weather-based risk analysis ready." });
      
      // Auto-save summary
      try {
        const summaryContent = `Risk Level: ${data.level} (Score: ${data.score})\n\nWeather Conditions:\n- Temperature: ${data.weather.temperature}°C\n- Humidity: ${data.weather.humidity}%\n- Rainfall: ${data.weather.rainfall}\n- Wind: ${data.weather.wind} km/h\n\nRisk Factors:\n${data.risks.map(r => `- ${r}`).join('\n')}\n\nRecommendations:\n${data.recommendations.map(r => `- ${r}`).join('\n')}`;
        
        await apiPost("/api/summary", {
          featureType: "Crop Risk Assessment",
          title: `Risk Assessment - ${cropNameToUse}`,
          content: summaryContent,
          metadata: {
            cropType: cropNameToUse,
            sowingDate: formData.sowingDate,
            location: location?.name || "",
            riskLevel: data.level,
            riskScore: data.score,
          },
        });
      } catch (summaryErr) {
        console.error("Failed to save summary", summaryErr);
      }
    } catch (err) {
      toast({ title: "Error", description: err?.message || "Failed to assess risk", variant: "destructive" });
    }
    setIsLoading(false);
  };

  const getRiskColor = (level) => {
    switch (level) { case "Low": return "text-success"; case "Medium": return "text-warning"; case "High": return "text-destructive"; default: return ""; }
  };
  const getRiskBg = (level) => {
    switch (level) { case "Low": return "bg-success/10 border-success/30"; case "Medium": return "bg-warning/10 border-warning/30"; case "High": return "bg-destructive/10 border-destructive/30"; default: return ""; }
  };

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader title="Crop Risk Assessment" subtitle="Analyze weather-based risks for your crops" />
      <div className="page-shell">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
            <Card className="shadow-sm border-border">
              <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><Shield className="w-5 h-5 text-primary" /> Enter Crop Details</CardTitle></CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-5">
                  <LocationPicker value={location} onChange={setLocation} />

                  <div className="space-y-2">
                    <Label>Crop Type</Label>
                    <Select
                      value={formData.cropType}
                      onValueChange={(v) => setFormData({ ...formData, cropType: v, customCropType: "" })}
                    >
                      <SelectTrigger className="rounded-xl h-11"><SelectValue placeholder="Select crop type" /></SelectTrigger>
                      <SelectContent>
                        {cropTypes.map((c) => (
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
                        onChange={(e) => setFormData({ ...formData, customCropType: e.target.value })}
                        className="rounded-xl h-11"
                        required
                      />
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label>Sowing Date</Label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <Input type="date" className="pl-10 rounded-xl h-11" value={formData.sowingDate} onChange={(e) => setFormData({ ...formData, sowingDate: e.target.value })} />
                    </div>
                  </div>
                  <Button type="submit" className="w-full rounded-xl" disabled={isLoading}>
                    {isLoading ? <span className="flex items-center gap-2"><div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />Analyzing Risks...</span>
                    : <span className="flex items-center gap-2"><Sparkles className="w-4 h-4" />Assess Risk Level</span>}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.2 }}>
            <Card className="h-full shadow-sm">
              <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><Cloud className="w-5 h-5 text-primary" /> Risk Analysis</CardTitle></CardHeader>
              <CardContent>
                {!result ? (
                  <div className="text-center py-12">
                    <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4"><Shield className="w-10 h-10 text-primary" /></div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">No Analysis Yet</h3>
                    <p className="text-muted-foreground text-sm">Enter your crop details to get a weather-based risk assessment.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className={`p-6 rounded-2xl border ${getRiskBg(result.level)}`}>
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground mb-1">Overall Risk Level</p>
                          <h3 className={`text-3xl font-bold ${getRiskColor(result.level)}`}>{result.level} Risk</h3>
                          <span className={`inline-block mt-2 ${result.level === "Low" ? "badge-risk-low" : result.level === "Medium" ? "badge-risk-medium" : "badge-risk-high"}`}>
                            {result.level}
                          </span>
                        </div>
                        <div className="text-right"><div className="text-4xl font-bold text-foreground">{result.score}</div><div className="text-sm text-muted-foreground">Risk Score</div></div>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { icon: Thermometer, label: "Weather Risk", value: `${result.weather.temperature}°C`, sub: "Temperature" },
                        { icon: Droplet, label: "Water Risk", value: `${result.weather.humidity}%`, sub: "Humidity" },
                        { icon: Cloud, label: "Rainfall", value: result.weather.rainfall, sub: "Condition" },
                        { icon: Wind, label: "Wind", value: `${result.weather.wind} km/h`, sub: "Speed" },
                      ].map((item) => (
                        <div key={item.label} className="p-4 rounded-xl border border-border bg-card flex items-center gap-3">
                          <item.icon className="w-6 h-6 text-primary shrink-0" />
                          <div>
                            <p className="text-xs text-muted-foreground">{item.label}</p>
                            <p className="font-semibold text-sm">{item.value}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div><h5 className="font-semibold text-foreground mb-3 flex items-center gap-2"><AlertTriangle className="w-4 h-4 text-warning" />Risk Factors</h5><ul className="space-y-2">{result.risks.map((r, i) => <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground"><div className="w-1.5 h-1.5 rounded-full bg-warning mt-2 flex-shrink-0" />{r}</li>)}</ul></div>
                    <div><h5 className="font-semibold text-foreground mb-3 flex items-center gap-2"><CheckCircle className="w-4 h-4 text-success" />Recommendations</h5><ul className="space-y-2">{result.recommendations.map((r, i) => <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground"><div className="w-1.5 h-1.5 rounded-full bg-success mt-2 flex-shrink-0" />{r}</li>)}</ul></div>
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

export default RiskAssessment;
