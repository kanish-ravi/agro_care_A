import { useState } from "react";
import { motion } from "framer-motion";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Droplets, Leaf, Calculator, CheckCircle, TrendingDown, Sparkles } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiPost } from "@/lib/api";

const ResourcePlanning = () => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [plan, setPlan] = useState(null);
  const [formData, setFormData] = useState({ cropType: "", fieldSize: "", soilType: "", growthStage: "" });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const data = await apiPost("/api/ai/crop-advisor", { type: "resource-planning", data: formData });
      setPlan(data);
      toast({ title: "Resource Plan Generated!", description: "Optimized fertilizer and irrigation recommendations ready." });
    } catch (err) {
      toast({ title: "Error", description: err?.message || "Failed to generate plan", variant: "destructive" });
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader title="Resource Planning" subtitle="Optimize fertilizer and irrigation for cost-effective farming" />
      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
            <Card>
              <CardHeader><CardTitle className="flex items-center gap-2"><Calculator className="w-5 h-5 text-primary" /> Farm Details</CardTitle></CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-2"><Label>Crop Type</Label>
                    <Select value={formData.cropType} onValueChange={(v) => setFormData({ ...formData, cropType: v })}>
                      <SelectTrigger><SelectValue placeholder="Select crop" /></SelectTrigger>
                      <SelectContent><SelectItem value="wheat">Wheat</SelectItem><SelectItem value="rice">Rice</SelectItem><SelectItem value="corn">Corn</SelectItem><SelectItem value="cotton">Cotton</SelectItem></SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2"><Label>Field Size (hectares)</Label><Input type="number" placeholder="e.g., 5" value={formData.fieldSize} onChange={(e) => setFormData({ ...formData, fieldSize: e.target.value })} /></div>
                  <div className="space-y-2"><Label>Soil Type</Label>
                    <Select value={formData.soilType} onValueChange={(v) => setFormData({ ...formData, soilType: v })}>
                      <SelectTrigger><SelectValue placeholder="Select soil type" /></SelectTrigger>
                      <SelectContent><SelectItem value="sandy">Sandy</SelectItem><SelectItem value="loamy">Loamy</SelectItem><SelectItem value="clay">Clay</SelectItem><SelectItem value="silt">Silt</SelectItem></SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2"><Label>Growth Stage</Label>
                    <Select value={formData.growthStage} onValueChange={(v) => setFormData({ ...formData, growthStage: v })}>
                      <SelectTrigger><SelectValue placeholder="Select stage" /></SelectTrigger>
                      <SelectContent><SelectItem value="sowing">Sowing</SelectItem><SelectItem value="vegetative">Vegetative</SelectItem><SelectItem value="flowering">Flowering</SelectItem><SelectItem value="fruiting">Fruiting</SelectItem></SelectContent>
                    </Select>
                  </div>
                  <Button type="submit" className="w-full bg-primary hover:bg-primary/90" disabled={isLoading}>
                    {isLoading ? <span className="flex items-center gap-2"><div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />Generating Plan...</span>
                    : <span className="flex items-center gap-2"><Sparkles className="w-4 h-4" />Generate Resource Plan</span>}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.2 }} className="lg:col-span-2 space-y-6">
            {!plan ? (
              <Card className="h-full"><CardContent className="flex items-center justify-center h-full py-12">
                <div className="text-center">
                  <div className="w-20 h-20 rounded-full bg-secondary flex items-center justify-center mx-auto mb-4"><Droplets className="w-10 h-10 text-muted-foreground" /></div>
                  <h3 className="text-lg font-medium text-foreground mb-2">No Plan Generated</h3>
                  <p className="text-muted-foreground">Enter your farm details to get optimized resource recommendations.</p>
                </div>
              </CardContent></Card>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <Card className="bg-gradient-to-br from-primary to-green-dark text-primary-foreground"><CardContent className="p-6">
                    <div className="flex items-center gap-2 mb-2"><Calculator className="w-5 h-5" /><span className="text-sm opacity-80">Total Cost</span></div>
                    <div className="text-3xl font-bold">₹{plan.totalCost.toLocaleString()}</div><div className="text-sm opacity-80">per hectare</div>
                  </CardContent></Card>
                  <Card className="bg-gradient-to-br from-success to-green-light text-success-foreground"><CardContent className="p-6">
                    <div className="flex items-center gap-2 mb-2"><TrendingDown className="w-5 h-5" /><span className="text-sm opacity-80">Potential Savings</span></div>
                    <div className="text-3xl font-bold">{plan.savingsPercent}%</div><div className="text-sm opacity-80">vs traditional methods</div>
                  </CardContent></Card>
                </div>
                <Card><CardHeader><CardTitle className="flex items-center gap-2"><Leaf className="w-5 h-5 text-primary" /> Fertilizer Recommendations</CardTitle></CardHeader><CardContent>
                  <div className="space-y-4">{plan.fertilizer.map((f, i) => (
                    <div key={i} className="p-4 rounded-xl border border-border hover:border-primary/30 transition-colors">
                      <div className="flex items-start justify-between"><div><h4 className="font-semibold text-foreground">{f.name}</h4><p className="text-sm text-muted-foreground mt-1">{f.timing}</p></div>
                      <div className="text-right"><p className="font-semibold text-foreground">{f.quantity}</p><p className="text-sm text-accent font-medium">₹{f.cost}</p></div></div>
                    </div>
                  ))}</div>
                </CardContent></Card>
                <Card><CardHeader><CardTitle className="flex items-center gap-2"><Droplets className="w-5 h-5 text-info" /> Irrigation Schedule <span className="ml-auto text-sm font-normal text-success">{plan.irrigation.savings}% water savings</span></CardTitle></CardHeader><CardContent>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="p-3 rounded-lg bg-secondary/50"><p className="text-xs text-muted-foreground">Frequency</p><p className="font-medium">{plan.irrigation.frequency}</p></div>
                    <div className="p-3 rounded-lg bg-secondary/50"><p className="text-xs text-muted-foreground">Amount</p><p className="font-medium">{plan.irrigation.amount}</p></div>
                  </div>
                  <div className="space-y-2">{plan.irrigation.schedule.map((s, i) => (
                    <div key={i} className="flex items-center gap-3 text-sm"><CheckCircle className="w-4 h-4 text-success flex-shrink-0" /><span className="text-muted-foreground">{s}</span></div>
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

export default ResourcePlanning;
