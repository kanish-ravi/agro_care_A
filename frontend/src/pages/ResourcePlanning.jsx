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
import { useAuth } from "@/contexts/AuthContext";
import LocationPicker from "@/components/LocationPicker";
import { CROP_OPTIONS_WITH_OTHERS } from "@/constants/crops";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as ReTooltip,
  ResponsiveContainer as ReResponsiveContainer,
  Legend as ReLegend,
} from "recharts";

const cropOptions = CROP_OPTIONS_WITH_OTHERS;

const ResourcePlanning = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [plan, setPlan] = useState(null);
  const [location, setLocation] = useState(user?.location || null);
  const [formData, setFormData] = useState({
    cropType: "",
    customCropType: "",
    fieldSize: "",
    soilType: "",
    growthStage: "",
  });
  const [fertilizerPrices, setFertilizerPrices] = useState({
    urea: "",
    dap: "",
    potash: "",
  });
  const [seedsCost, setSeedsCost] = useState("");
  const [laborCost, setLaborCost] = useState("");
  const [equipmentInputs, setEquipmentInputs] = useState({
    type: "Tractor",
    mode: "rent",
    ratePerHour: "",
    hoursNeeded: "",
    purchasePrice: "",
    lifespanYears: "",
    seasonsPerYear: "",
    fuelCost: "",
    maintenanceCost: "",
  });
  const [expectedYield, setExpectedYield] = useState("");
  const [expectedPrice, setExpectedPrice] = useState("");
  const [fertilizerMode, setFertilizerMode] = useState("chemical");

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
      const data = await apiPost("/api/ai/crop-advisor", { type: "resource-planning", data: payload });
      setPlan(data);
      toast({ title: "Resource Plan Generated!", description: "Optimized fertilizer and irrigation recommendations ready." });

      // Auto-save summary
      try {
        const summaryContent = `Crop: ${cropNameToUse}\nField Size: ${formData.fieldSize} hectares\nLocation: ${
          location?.name || "Not specified"
        }\nSoil Type: ${formData.soilType || "Not specified"}\nGrowth Stage: ${
          formData.growthStage || "Not specified"
        }\n\nTotal Cost: ₹${data.totalCost.toLocaleString()} per hectare\nSavings: ${
          data.savingsPercent
        }%\n\nIrrigation:\n- Frequency: ${data.irrigation.frequency}\n- Amount: ${
          data.irrigation.amount
        }\n\nFertilizer Recommendations:\n${data.fertilizer
          .map((f) => `- ${f.name}: ${f.quantity} (${f.timing})`)
          .join("\n")}`;

        await apiPost("/api/summary", {
          featureType: "Resource Planning",
          title: `Resource Plan - ${cropNameToUse}`,
          content: summaryContent,
          metadata: {
            cropType: cropNameToUse,
            fieldSize: formData.fieldSize,
            location: location?.name || "",
          },
        });
      } catch (summaryErr) {
        console.error("Failed to save resource planning summary", summaryErr);
      }
    } catch (err) {
      toast({ title: "Error", description: err?.message || "Failed to generate plan", variant: "destructive" });
    }
    setIsLoading(false);
  };

  const cropNameToUse = formData.cropType === "Others" ? formData.customCropType : formData.cropType;
  const acres = parseFloat(formData.fieldSize || "0") * 2.471; // approx hectares -> acres

  const baseFertilizerPlan =
    cropNameToUse === "Corn"
      ? [
          { name: "Urea", perAcre: 50 },
          { name: "DAP", perAcre: 40 },
          { name: "Potash", perAcre: 20 },
        ]
      : [
          { name: "Urea", perAcre: 40 },
          { name: "DAP", perAcre: 35 },
          { name: "Potash", perAcre: 15 },
        ];

  const fertilizerRows = baseFertilizerPlan.map((f) => {
    const totalQty = acres > 0 ? f.perAcre * acres : 0;
    const pricePerKg = parseFloat(fertilizerPrices[f.name.toLowerCase()] || "0");
    const totalCost = totalQty * pricePerKg;
    return { ...f, totalQty, pricePerKg, totalCost };
  });

  const totalFertilizerCost = fertilizerRows.reduce((sum, r) => sum + (isNaN(r.totalCost) ? 0 : r.totalCost), 0);
  const totalSeedsCost = parseFloat(seedsCost || "0");
  const totalLaborCost = parseFloat(laborCost || "0");

  const stageDistribution = {
    germination: 0.2,
    vegetative: 0.4,
    flowering: 0.3,
    fruiting: 0.1,
  };

  const equipmentCost =
    equipmentInputs.mode === "rent"
      ? (parseFloat(equipmentInputs.ratePerHour || "0") || 0) *
        (parseFloat(equipmentInputs.hoursNeeded || "0") || 0)
      : (() => {
          const price = parseFloat(equipmentInputs.purchasePrice || "0") || 0;
          const years = parseFloat(equipmentInputs.lifespanYears || "0") || 1;
          const seasonsPerYear = parseFloat(equipmentInputs.seasonsPerYear || "0") || 1;
          const depreciationPerSeason = years > 0 ? price / (years * seasonsPerYear) : 0;
          return depreciationPerSeason;
        })();

  const fuelCost = parseFloat(equipmentInputs.fuelCost || "0") || 0;
  const maintenanceCost = parseFloat(equipmentInputs.maintenanceCost || "0") || 0;
  const totalEquipmentCost = equipmentCost + fuelCost + maintenanceCost;

  const totalInvestment =
    totalSeedsCost + totalFertilizerCost + totalLaborCost + totalEquipmentCost;

  const expectedRevenue =
    (parseFloat(expectedYield || "0") || 0) * (parseFloat(expectedPrice || "0") || 0);
  const expectedProfit = expectedRevenue - totalInvestment;
  const roi =
    totalInvestment > 0 ? (expectedProfit / totalInvestment) * 100 : 0;

  const stageDistributionCosts = {
    germination: totalFertilizerCost * stageDistribution.germination,
    vegetative: totalFertilizerCost * stageDistribution.vegetative,
    flowering: totalFertilizerCost * stageDistribution.flowering,
    fruiting: totalFertilizerCost * stageDistribution.fruiting,
  };

  const expensePieData = [
    { name: "Seeds", value: totalSeedsCost },
    { name: "Fertilizers", value: totalFertilizerCost },
    { name: "Equipment", value: totalEquipmentCost },
    { name: "Labor", value: totalLaborCost },
  ].filter((s) => s.value > 0);

  const expenseBarData = [
    {
      name: "This crop",
      Seeds: totalSeedsCost,
      Fertilizers: totalFertilizerCost,
      Equipment: totalEquipmentCost,
      Labor: totalLaborCost,
    },
  ];

  const organicFactor = fertilizerMode === "organic" ? 1.1 : 1.0;
  const organicYieldFactor = fertilizerMode === "organic" ? 0.95 : 1.0;

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader title="Resource Planning" subtitle="Optimize fertilizer and irrigation for cost-effective farming" />
      <div className="page-shell">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
            <Card className="bg-gradient-to-br from-green-50 to-yellow-50">
              <CardHeader><CardTitle className="flex items-center gap-2"><Calculator className="w-5 h-5 text-primary" /> Farm Details</CardTitle></CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-4">
                  <LocationPicker value={location} onChange={setLocation} />
                  <div className="space-y-1">
                    <Label>Crop Type</Label>
                    <Select value={formData.cropType} onValueChange={(v) => setFormData({ ...formData, cropType: v })}>
                      <SelectTrigger><SelectValue placeholder="Select crop" /></SelectTrigger>
                      <SelectContent>
                        {cropOptions.map((c) => (
                          <SelectItem key={c} value={c}>
                            {c}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {formData.cropType === "Others" && (
                    <div className="space-y-1">
                      <Label>Custom Crop Name</Label>
                      <Input
                        placeholder="Enter custom crop name"
                        value={formData.customCropType}
                        onChange={(e) => setFormData({ ...formData, customCropType: e.target.value })}
                        required
                      />
                    </div>
                  )}
                  <div className="space-y-1">
                    <Label>Field Size (hectares)</Label>
                    <Input type="number" placeholder="e.g., 5" value={formData.fieldSize} onChange={(e) => setFormData({ ...formData, fieldSize: e.target.value })} />
                  </div>
                  <div className="space-y-1">
                    <Label>Soil Type</Label>
                    <Select value={formData.soilType} onValueChange={(v) => setFormData({ ...formData, soilType: v })}>
                      <SelectTrigger><SelectValue placeholder="Select soil type" /></SelectTrigger>
                      <SelectContent><SelectItem value="sandy">Sandy</SelectItem><SelectItem value="loamy">Loamy</SelectItem><SelectItem value="clay">Clay</SelectItem><SelectItem value="silt">Silt</SelectItem></SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <Label>Growth Stage</Label>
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

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.2 }} className="lg:col-span-1 space-y-6">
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
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Leaf className="w-5 h-5 text-primary" /> Fertilizer Recommendations
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                  <div className="space-y-4">{plan.fertilizer.map((f, i) => (
                    <div key={i} className="p-4 rounded-xl border border-border hover:border-primary/30 transition-colors">
                      <div className="flex items-start justify-between"><div><h4 className="font-semibold text-foreground">{f.name}</h4><p className="text-sm text-muted-foreground mt-1">{f.timing}</p></div>
                      <div className="text-right"><p className="font-semibold text-foreground">{f.quantity}</p><p className="text-sm text-accent font-medium">₹{f.cost}</p></div></div>
                    </div>
                  ))}</div>
                  </CardContent>
                </Card>
                <Card><CardHeader><CardTitle className="flex items-center gap-2"><Droplets className="w-5 h-5 text-info" /> Irrigation Schedule <span className="ml-auto text-sm font-normal text-success">{plan.irrigation.savings}% water savings</span></CardTitle></CardHeader><CardContent>
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="p-3 rounded-lg bg-secondary/50"><p className="text-xs text-muted-foreground">Frequency</p><p className="font-medium">{plan.irrigation.frequency}</p></div>
                    <div className="p-3 rounded-lg bg-secondary/50"><p className="text-xs text-muted-foreground">Amount</p><p className="font-medium">{plan.irrigation.amount}</p></div>
                  </div>
                  <div className="space-y-2">{plan.irrigation.schedule.map((s, i) => (
                    <div key={i} className="flex items-center gap-3 text-sm"><CheckCircle className="w-4 h-4 text-success flex-shrink-0" /><span className="text-muted-foreground">{s}</span></div>
                  ))}</div>
                </CardContent></Card>
              <Card className="w-full max-w-[980px] mx-auto">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calculator className="w-5 h-5 text-primary" />
                    Fertilizer & Equipment Cost Planner
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Fertilizer table */}
                  <div className="space-y-3">
                    <h3 className="text-sm font-semibold">Fertilizer plan ({cropNameToUse || "Crop"})</h3>
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left border border-border rounded-lg overflow-hidden">
                        <thead className="bg-secondary/60">
                          <tr>
                            <th className="px-3 py-2">Fertilizer</th>
                            <th className="px-3 py-2 text-center">Per acre (kg)</th>
                            <th className="px-3 py-2 text-center">Total (kg)</th>
                            <th className="px-3 py-2 text-center">Price/kg (₹)</th>
                            <th className="px-3 py-2 text-center">Total cost (₹)</th>
                          </tr>
                        </thead>
                        <tbody>
                          {fertilizerRows.map((row) => (
                            <tr key={row.name} className="border-t border-border">
                              <td className="px-3 py-2 font-medium">{row.name}</td>
                              <td className="px-3 py-2 text-center">{row.perAcre}</td>
                              <td className="px-3 py-2 text-center">{row.totalQty.toFixed(1)}</td>
                              <td className="px-3 py-2 text-center">
                                <Input
                                  type="number"
                                  className="h-7 text-xs text-center"
                                  value={fertilizerPrices[row.name.toLowerCase()]}
                                  onChange={(e) =>
                                    setFertilizerPrices((prev) => ({
                                      ...prev,
                                      [row.name.toLowerCase()]: e.target.value,
                                    }))
                                  }
                                />
                              </td>
                              <td className="px-3 py-2 text-center">
                                ₹{isNaN(row.totalCost) ? "0" : row.totalCost.toFixed(0)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Stage split: Germination 20%, Vegetative 40%, Flowering 30%, Fruiting 10%.
                    </p>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-[11px]">
                      <div className="p-2 rounded-lg bg-secondary/60">
                        <p className="font-medium">Germination</p>
                        <p>₹{stageDistributionCosts.germination.toFixed(0)}</p>
                      </div>
                      <div className="p-2 rounded-lg bg-secondary/60">
                        <p className="font-medium">Vegetative</p>
                        <p>₹{stageDistributionCosts.vegetative.toFixed(0)}</p>
                      </div>
                      <div className="p-2 rounded-lg bg-secondary/60">
                        <p className="font-medium">Flowering</p>
                        <p>₹{stageDistributionCosts.flowering.toFixed(0)}</p>
                      </div>
                      <div className="p-2 rounded-lg bg-secondary/60">
                        <p className="font-medium">Fruiting</p>
                        <p>₹{stageDistributionCosts.fruiting.toFixed(0)}</p>
                      </div>
                    </div>
                    <div className="mt-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center justify-between">
                      <span className="font-medium">
                        Next fertilizer application in 5 days
                      </span>
                      <span className="text-[11px] text-emerald-700">
                        Based on stage planner
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                    <div className="space-y-4">
                      <div className="space-y-1">
                        <Label>Seeds cost (₹)</Label>
                        <Input
                          type="number"
                          value={seedsCost}
                          onChange={(e) => setSeedsCost(e.target.value)}
                          placeholder="e.g., 3000"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label>Labor cost (₹)</Label>
                        <Input
                          type="number"
                          value={laborCost}
                          onChange={(e) => setLaborCost(e.target.value)}
                          placeholder="e.g., 6000"
                        />
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div className="space-y-1">
                        <Label>Equipment type</Label>
                        <Select
                          value={equipmentInputs.type}
                          onValueChange={(v) =>
                            setEquipmentInputs((prev) => ({ ...prev, type: v }))
                          }
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Select equipment" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="Tractor">Tractor</SelectItem>
                            <SelectItem value="Sprayer">Sprayer</SelectItem>
                            <SelectItem value="Water Pump">Water Pump</SelectItem>
                            <SelectItem value="Harvester">Harvester</SelectItem>
                            <SelectItem value="Rotavator">Rotavator</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="space-y-1">
                        <Label>Mode</Label>
                        <Select
                          value={equipmentInputs.mode}
                          onValueChange={(v) =>
                            setEquipmentInputs((prev) => ({ ...prev, mode: v }))
                          }
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="rent">Rent</SelectItem>
                            <SelectItem value="own">Own</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      {equipmentInputs.mode === "rent" ? (
                        <>
                          <div className="space-y-1">
                            <Label>Rent (₹ per hour)</Label>
                            <Input
                              type="number"
                              value={equipmentInputs.ratePerHour}
                              onChange={(e) =>
                                setEquipmentInputs((prev) => ({
                                  ...prev,
                                  ratePerHour: e.target.value,
                                }))
                              }
                              placeholder="e.g., 1200"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label>Hours needed</Label>
                            <Input
                              type="number"
                              value={equipmentInputs.hoursNeeded}
                              onChange={(e) =>
                                setEquipmentInputs((prev) => ({
                                  ...prev,
                                  hoursNeeded: e.target.value,
                                }))
                              }
                              placeholder="e.g., 3"
                            />
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="space-y-1">
                            <Label>Equipment price (₹)</Label>
                            <Input
                              type="number"
                              value={equipmentInputs.purchasePrice}
                              onChange={(e) =>
                                setEquipmentInputs((prev) => ({
                                  ...prev,
                                  purchasePrice: e.target.value,
                                }))
                              }
                              placeholder="e.g., 500000"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label>Lifespan (years)</Label>
                            <Input
                              type="number"
                              value={equipmentInputs.lifespanYears}
                              onChange={(e) =>
                                setEquipmentInputs((prev) => ({
                                  ...prev,
                                  lifespanYears: e.target.value,
                                }))
                              }
                              placeholder="e.g., 10"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label>Seasons per year</Label>
                            <Input
                              type="number"
                              value={equipmentInputs.seasonsPerYear}
                              onChange={(e) =>
                                setEquipmentInputs((prev) => ({
                                  ...prev,
                                  seasonsPerYear: e.target.value,
                                }))
                              }
                              placeholder="e.g., 2"
                            />
                          </div>
                        </>
                      )}
                      <div className="space-y-1">
                        <Label>Fuel cost for this crop (₹)</Label>
                        <Input
                          type="number"
                          value={equipmentInputs.fuelCost}
                          onChange={(e) =>
                            setEquipmentInputs((prev) => ({
                              ...prev,
                              fuelCost: e.target.value,
                            }))
                          }
                          placeholder="e.g., 1500"
                        />
                      </div>
                      <div className="space-y-1">
                        <Label>Maintenance & repairs (₹)</Label>
                        <Input
                          type="number"
                          value={equipmentInputs.maintenanceCost}
                          onChange={(e) =>
                            setEquipmentInputs((prev) => ({
                              ...prev,
                              maintenanceCost: e.target.value,
                            }))
                          }
                          placeholder="e.g., 800"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Expense & ROI summary */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <Card className="bg-primary/5 border-primary/20">
                      <CardContent className="p-4 space-y-3">
                        <h4 className="text-sm font-semibold">Expense breakdown</h4>
                        <p className="text-xs text-muted-foreground">
                          Seeds: ₹{totalSeedsCost.toFixed(0)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Fertilizers: ₹{totalFertilizerCost.toFixed(0)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Equipment: ₹{totalEquipmentCost.toFixed(0)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Labor: ₹{totalLaborCost.toFixed(0)}
                        </p>
                        <div className="pt-2 border-t border-primary/20 mt-2">
                          <p className="text-xs font-semibold">
                            Total investment: ₹{totalInvestment.toFixed(0)}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                    <Card className="bg-emerald-50 border-emerald-200">
                      <CardContent className="p-4 space-y-3">
                        <h4 className="text-sm font-semibold">Cost prediction before cultivation</h4>
                        <div className="grid grid-cols-2 gap-4 text-xs">
                          <div className="space-y-1">
                            <Label>Expected yield (quantity)</Label>
                            <Input
                              type="number"
                              value={expectedYield}
                              onChange={(e) => setExpectedYield(e.target.value)}
                              placeholder="e.g., 25"
                            />
                          </div>
                          <div className="space-y-1">
                            <Label>Expected price (₹/quantity)</Label>
                            <Input
                              type="number"
                              value={expectedPrice}
                              onChange={(e) => setExpectedPrice(e.target.value)}
                              placeholder="e.g., 1800"
                            />
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Estimated total cost: ₹{totalInvestment.toFixed(0)}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Estimated revenue: ₹{expectedRevenue.toFixed(0)}
                        </p>
                        <p className="text-xs">
                          Estimated profit:{" "}
                          <span
                            className={
                              expectedProfit > 0
                                ? "text-emerald-700"
                                : expectedProfit < 0
                                ? "text-red-600"
                                : "text-slate-700"
                            }
                          >
                            ₹{expectedProfit.toFixed(0)}
                          </span>{" "}
                          ({isNaN(roi) ? 0 : roi.toFixed(1)}% ROI)
                        </p>
                        <div className="mt-4 pt-4 border-t border-emerald-200 space-y-3 text-[11px] text-emerald-900">
                          <div className="flex flex-wrap items-center justify-between gap-4">
                            <p className="font-semibold">Organic vs Chemical</p>
                            <div className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 p-1 gap-1">
                              <button
                                type="button"
                                onClick={() => setFertilizerMode("chemical")}
                                className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all ${
                                  fertilizerMode === "chemical"
                                    ? "bg-emerald-700 text-white shadow"
                                    : "text-emerald-900 hover:bg-emerald-100"
                                }`}
                              >
                                Chemical
                              </button>
                              <button
                                type="button"
                                onClick={() => setFertilizerMode("organic")}
                                className={`px-3 py-1 rounded-full text-[11px] font-semibold transition-all ${
                                  fertilizerMode === "organic"
                                    ? "bg-amber-500 text-amber-950 shadow"
                                    : "text-emerald-900 hover:bg-emerald-100"
                                }`}
                              >
                                Organic
                              </button>
                            </div>
                          </div>
                          <p>
                            Mode:{" "}
                            <span className="font-medium">
                              {fertilizerMode === "organic" ? "Organic inputs (higher cost, better soil health)" : "Chemical inputs (lower cost, faster response)"}
                            </span>
                          </p>
                          <p>
                            Adjusted fertilizer cost: ₹
                            {(totalFertilizerCost * organicFactor).toFixed(0)}
                          </p>
                          <p>
                            Expected yield impact:{" "}
                            {fertilizerMode === "organic"
                              ? "slightly lower short-term yield, improved long-term soil health."
                              : "higher short-term yield, monitor soil health over seasons."}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Final Expense Summary with charts */}
                  <Card className="bg-gradient-to-br from-emerald-50 via-green-50 to-emerald-100 border-emerald-200/70">
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Calculator className="w-5 h-5 text-primary" />
                        Expense Summary & Distribution
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-1 text-xs text-emerald-900">
                          <p>
                            <span className="font-semibold">Seeds:</span> ₹
                            {totalSeedsCost.toFixed(0)}
                          </p>
                          <p>
                            <span className="font-semibold">Fertilizers:</span> ₹
                            {totalFertilizerCost.toFixed(0)}
                          </p>
                          <p>
                            <span className="font-semibold">Equipment:</span> ₹
                            {totalEquipmentCost.toFixed(0)}
                          </p>
                          <p>
                            <span className="font-semibold">Labor:</span> ₹
                            {totalLaborCost.toFixed(0)}
                          </p>
                          <div className="pt-2 border-t border-emerald-300/60 mt-1">
                            <p className="text-sm font-semibold">
                              Total Investment: ₹{totalInvestment.toFixed(0)}
                            </p>
                          </div>
                        </div>
                        <div className="h-32">
                          {expensePieData.length > 0 && (
                            <ReResponsiveContainer width="100%" height="100%">
                              <PieChart>
                                <Pie
                                  data={expensePieData}
                                  dataKey="value"
                                  nameKey="name"
                                  cx="50%"
                                  cy="50%"
                                  outerRadius={50}
                                  label
                                >
                                  {expensePieData.map((_, idx) => (
                                    <Cell
                                      key={idx}
                                      fill={["#16a34a", "#22c55e", "#84cc16", "#65a30d"][idx % 4]}
                                    />
                                  ))}
                                </Pie>
                                <ReTooltip />
                              </PieChart>
                            </ReResponsiveContainer>
                          )}
                        </div>
                      </div>
                      {expensePieData.length > 0 && (
                        <div className="h-40">
                          <ReResponsiveContainer width="100%" height="100%">
                            <BarChart data={expenseBarData}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#bbf7d0" />
                              <XAxis dataKey="name" />
                              <YAxis />
                              <ReTooltip />
                              <ReLegend />
                              <Bar dataKey="Seeds" stackId="a" fill="#bbf7d0" />
                              <Bar dataKey="Fertilizers" stackId="a" fill="#4ade80" />
                              <Bar dataKey="Equipment" stackId="a" fill="#a3e635" />
                              <Bar dataKey="Labor" stackId="a" fill="#65a30d" />
                            </BarChart>
                          </ReResponsiveContainer>
                        </div>
                      )}
                      <p className="text-[11px] text-emerald-800">
                        This summary can be reviewed alongside your Profit &amp; Loss card on the
                        Current Crop page to understand overall investment vs. revenue.
                      </p>
                    </CardContent>
                  </Card>
                </CardContent>
              </Card>
              </>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default ResourcePlanning;
