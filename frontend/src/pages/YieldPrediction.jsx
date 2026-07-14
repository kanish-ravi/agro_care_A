import { useState } from "react";
import { motion } from "framer-motion";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, BarChart3, AlertTriangle, Sparkles, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiPost } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import LocationPicker from "@/components/LocationPicker";
import { CROP_OPTIONS_WITH_OTHERS } from "@/constants/crops";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from "recharts";

const cropTypes = CROP_OPTIONS_WITH_OTHERS;

const YieldPrediction = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [location, setLocation] = useState(user?.location || null);
  const [formData, setFormData] = useState({
    cropType: "",
    customCropType: "",
    fieldSize: "",
    sowingDate: "",
    currentStage: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cropNameToUse = formData.cropType === "Others" ? formData.customCropType : formData.cropType;
    if (!cropNameToUse || cropNameToUse.trim() === "") {
      toast({ title: "Error", description: "Please select or enter a crop type", variant: "destructive" });
      return;
    }

    setIsLoading(true);
    try {
      const payload = {
        ...formData,
        cropType: cropNameToUse,
        locationName: location?.name || "",
        lat: location?.lat || null,
        lon: location?.lon || null,
      };
      const data = await apiPost("/api/ai/crop-advisor", { type: "yield-prediction", data: payload });
      setResult(data);
      toast({ title: "Prediction Complete!", description: "Yield prediction and loss analysis ready." });

      // Auto-save summary
      try {
        const summaryContent = `Crop: ${cropNameToUse}\nField Size: ${formData.fieldSize} hectares\nLocation: ${
          location?.name || "Not specified"
        }\n\nExpected Yield: ${data.expectedYield} ${data.yieldUnit}\nLoss Percentage: ${
          data.lossPercentage
        }%\n\nLoss Factors:\n${data.lossReasons.map((r) => `- ${r.factor}: ${r.impact}%`).join("\n")}`;

        await apiPost("/api/summary", {
          featureType: "Yield Prediction",
          title: `Yield Prediction - ${cropNameToUse}`,
          content: summaryContent,
          metadata: {
            cropType: cropNameToUse,
            fieldSize: formData.fieldSize,
            location: location?.name || "",
            expectedYield: data.expectedYield,
            yieldUnit: data.yieldUnit,
          },
        });
      } catch (summaryErr) {
        console.error("Failed to save yield prediction summary", summaryErr);
      }
    } catch (err) {
      toast({ title: "Error", description: err?.message || "Failed to predict yield", variant: "destructive" });
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader title="Yield Prediction" subtitle="Predict harvest outcomes and identify loss factors" />
      <div className="page-shell">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
            <Card className="shadow-sm border-border">
              <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><TrendingUp className="w-5 h-5 text-primary" /> Crop Information</CardTitle></CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-5">
                  <LocationPicker value={location} onChange={setLocation} />

                  <div className="space-y-2"><Label>Crop Type</Label>
                    <Select value={formData.cropType} onValueChange={(v) => setFormData({ ...formData, cropType: v })}>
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
                  <div className="space-y-2"><Label>Field Size (hectares)</Label><Input type="number" placeholder="e.g., 5" className="rounded-xl h-11" value={formData.fieldSize} onChange={(e) => setFormData({ ...formData, fieldSize: e.target.value })} /></div>
                  <div className="space-y-2"><Label>Sowing Date</Label><Input type="date" className="rounded-xl h-11" value={formData.sowingDate} onChange={(e) => setFormData({ ...formData, sowingDate: e.target.value })} /></div>
                  <div className="space-y-2"><Label>Current Growth Stage</Label>
                    <Select value={formData.currentStage} onValueChange={(v) => setFormData({ ...formData, currentStage: v })}>
                      <SelectTrigger className="rounded-xl h-11"><SelectValue placeholder="Select growth stage" /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="germination">Germination</SelectItem>
                        <SelectItem value="vegetative">Vegetative</SelectItem>
                        <SelectItem value="flowering">Flowering</SelectItem>
                        <SelectItem value="fruiting">Fruiting</SelectItem>
                        <SelectItem value="maturity">Maturity</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button type="submit" className="w-full rounded-xl" disabled={isLoading}>
                    {isLoading ? <span className="flex items-center gap-2"><div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />Predicting...</span>
                    : <span className="flex items-center gap-2"><Sparkles className="w-4 h-4" />Calculate Yield</span>}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.2 }} className="space-y-6">
            {!result ? (
              <Card className="h-full shadow-sm"><CardContent className="flex items-center justify-center h-full py-12">
                <div className="text-center">
                  <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4"><BarChart3 className="w-10 h-10 text-primary" /></div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">No Prediction Yet</h3>
                  <p className="text-muted-foreground text-sm">Enter your crop details to get AI-powered yield predictions.</p>
                </div>
              </CardContent></Card>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <Card className="bg-hero-gradient text-white border-0 shadow-green"><CardContent className="p-6">
                    <div className="flex items-center gap-2 mb-2"><ArrowUpRight className="w-5 h-5" /><span className="text-sm opacity-80">Expected Yield</span></div>
                    <div className="text-4xl font-bold mb-1">{result.expectedYield}</div><div className="text-sm opacity-80">{result.yieldUnit}</div>
                  </CardContent></Card>
                  <Card className="bg-[#F59E0B] text-white border-0"><CardContent className="p-6">
                    <div className="flex items-center gap-2 mb-2"><ArrowDownRight className="w-5 h-5" /><span className="text-sm opacity-80">Potential Loss</span></div>
                    <div className="text-4xl font-bold mb-1">{result.lossPercentage}%</div><div className="text-sm opacity-80">Loss estimate</div>
                  </CardContent></Card>
                </div>
                <Card className="shadow-sm"><CardHeader><CardTitle className="text-base">Yield Comparison</CardTitle></CardHeader><CardContent>
                  <div className="h-48"><ResponsiveContainer width="100%" height="100%">
                    <BarChart data={result.comparison}><CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" /><XAxis dataKey="label" fontSize={11} stroke="hsl(var(--muted-foreground))" /><YAxis fontSize={11} stroke="hsl(var(--muted-foreground))" /><Tooltip />
                      <Bar dataKey="value" radius={[6, 6, 0, 0]}>{result.comparison.map((_, i) => <Cell key={`cell-${i}`} fill={i === 0 ? "#16A34A" : "#94A3B8"} />)}</Bar>
                    </BarChart>
                  </ResponsiveContainer></div>
                </CardContent></Card>
                <Card className="shadow-sm"><CardHeader><CardTitle className="flex items-center gap-2 text-base"><AlertTriangle className="w-4 h-4 text-warning" /> Loss Contributing Factors</CardTitle></CardHeader><CardContent>
                  <div className="space-y-4">{result.lossReasons.map((r, i) => (
                    <div key={i}><div className="flex items-center justify-between mb-1"><span className="text-sm text-foreground">{r.factor}</span><span className="text-sm font-medium text-muted-foreground">{r.impact}%</span></div><Progress value={r.impact} className="h-2" /></div>
                  ))}</div>
                </CardContent></Card>
              </>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default YieldPrediction;
