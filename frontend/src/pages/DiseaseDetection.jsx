import { useState, useRef } from "react";
import { motion } from "framer-motion";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Camera, Upload, AlertTriangle, CheckCircle, Leaf, Bug, Pill, Lightbulb, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiPost } from "@/lib/api";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CROP_OPTIONS_WITH_OTHERS } from "@/constants/crops";
import { Progress } from "@/components/ui/progress";

const cropOptions = CROP_OPTIONS_WITH_OTHERS;

const DiseaseDetection = () => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);
  const [result, setResult] = useState(null);
  const fileInputRef = useRef(null);
  const [formData, setFormData] = useState({
    cropType: "",
    customCropType: "",
  });

  const handleImageSelect = (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setSelectedImage(e.target?.result);
        setResult(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedImage) return;

    const cropNameToUse =
      formData.cropType === "Others" ? formData.customCropType : formData.cropType;
    if (!cropNameToUse || cropNameToUse.trim() === "") {
      toast({
        title: "Crop Required",
        description: "Please select or enter a crop to analyze disease for.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const data = await apiPost("/api/ai/disease-detect", {
        imageBase64: selectedImage,
        cropType: cropNameToUse,
      });
      setResult(data);
      toast({ title: "Analysis Complete!", description: "Disease detected and treatment recommendations ready." });

      // Auto-save summary
      try {
        const summaryContent = `Crop: ${cropNameToUse}\n\nDisease: ${
          data.disease
        }\nSeverity: ${data.severity}\nConfidence: ${data.confidence}%\n\nCause:\n${
          data.cause
        }\n\nPrevention:\n${data.prevention
          .map((item) => `- ${item}`)
          .join("\n")}\n\nTreatment:\n${data.treatment
          .map((item) => `- ${item}`)
          .join("\n")}`;

        await apiPost("/api/summary", {
          featureType: "Disease Detection",
          title: `Disease Detection - ${cropNameToUse}`,
          content: summaryContent,
          metadata: {
            cropType: cropNameToUse,
            disease: data.disease,
            severity: data.severity,
            confidence: data.confidence,
          },
        });
      } catch (summaryErr) {
        console.error("Failed to save disease detection summary", summaryErr);
      }
    } catch (err) {
      toast({ title: "Error", description: err?.message || "Failed to analyze image", variant: "destructive" });
    }
    setIsLoading(false);
  };

  const getSeverityColor = (severity) => {
    switch (severity) {
      case "Low": return "badge-risk-low";
      case "Medium": return "badge-risk-medium";
      case "High": return "badge-risk-high";
      default: return "";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader title="AgroVision AI - Disease Detection" subtitle="Upload crop leaf images for instant disease analysis" />
      <div className="p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Camera className="w-5 h-5 text-primary" /> Upload Leaf Image
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4 mb-4">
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
                </div>
                <input type="file" ref={fileInputRef} onChange={handleImageSelect} accept="image/*" className="hidden" />
                {!selectedImage ? (
                  <div onClick={() => fileInputRef.current?.click()} className="border-2 border-dashed border-border rounded-xl p-12 text-center cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-all">
                    <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mx-auto mb-4">
                      <Upload className="w-8 h-8 text-muted-foreground" />
                    </div>
                    <h3 className="text-lg font-medium text-foreground mb-2">Upload Crop Leaf Image</h3>
                    <p className="text-muted-foreground text-sm mb-4">Drag and drop or click to select</p>
                    <p className="text-xs text-muted-foreground">Supported: JPG, PNG, WEBP (Max 10MB)</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="relative">
                      <img src={selectedImage} alt="Selected crop leaf" className="w-full h-64 object-cover rounded-xl" />
                      <button onClick={() => { setSelectedImage(null); setResult(null); }} className="absolute top-2 right-2 w-8 h-8 rounded-full bg-background/80 backdrop-blur-sm flex items-center justify-center hover:bg-background transition-colors">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex gap-3">
                      <Button variant="outline" className="flex-1" onClick={() => fileInputRef.current?.click()}>Change Image</Button>
                      <Button className="flex-1 bg-primary hover:bg-primary/90" onClick={handleAnalyze} disabled={isLoading}>
                        {isLoading ? (
                          <span className="flex items-center gap-2"><div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />Analyzing...</span>
                        ) : (
                          <span className="flex items-center gap-2"><Camera className="w-4 h-4" />Analyze Image</span>
                        )}
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
            <Card className="mt-6">
              <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Lightbulb className="w-5 h-5 text-accent" /> Tips for Best Results</CardTitle></CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-success mt-0.5 flex-shrink-0" />Take clear, well-lit photos of affected leaves</li>
                  <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-success mt-0.5 flex-shrink-0" />Include both healthy and affected parts if possible</li>
                  <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-success mt-0.5 flex-shrink-0" />Avoid blurry or shadowy images</li>
                  <li className="flex items-start gap-2"><CheckCircle className="w-4 h-4 text-success mt-0.5 flex-shrink-0" />Capture from multiple angles for better accuracy</li>
                </ul>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5, delay: 0.2 }}>
            <Card className="h-full">
              <CardHeader><CardTitle className="flex items-center gap-2"><Bug className="w-5 h-5 text-primary" /> Analysis Results</CardTitle></CardHeader>
              <CardContent>
                {!result ? (
                  <div className="text-center py-12">
                    <div className="w-20 h-20 rounded-full bg-secondary flex items-center justify-center mx-auto mb-4"><Leaf className="w-10 h-10 text-muted-foreground" /></div>
                    <h3 className="text-lg font-medium text-foreground mb-2">No Analysis Yet</h3>
                    <p className="text-muted-foreground">Upload a crop leaf image and click analyze to detect diseases and get treatment recommendations.</p>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div className="p-4 rounded-xl bg-destructive/10 border border-destructive/20">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl bg-destructive/20 flex items-center justify-center"><AlertTriangle className="w-6 h-6 text-destructive" /></div>
                          <div>
                            <h4 className="font-semibold text-foreground text-lg">{result.disease}</h4>
                            <div className="flex items-center gap-2 mt-1"><span className={getSeverityColor(result.severity)}>{result.severity} Severity</span></div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold text-primary">{result.confidence}%</div>
                          <div className="text-xs text-muted-foreground">Confidence</div>
                        </div>
                      </div>
                      <div className="mt-2">
                        <Progress value={result.confidence} className="h-2 bg-destructive/10" />
                      </div>
                    </div>
                    <div><h5 className="font-semibold text-foreground mb-2 flex items-center gap-2"><Bug className="w-4 h-4 text-warning" />Cause</h5><p className="text-sm text-muted-foreground leading-relaxed">{result.cause}</p></div>
                    <div>
                      <h5 className="font-semibold text-foreground mb-3 flex items-center gap-2"><CheckCircle className="w-4 h-4 text-success" />Prevention Measures</h5>
                      <ul className="space-y-2">{result.prevention.map((item, i) => <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground"><div className="w-1.5 h-1.5 rounded-full bg-success mt-2 flex-shrink-0" />{item}</li>)}</ul>
                    </div>
                    <div>
                      <h5 className="font-semibold text-foreground mb-3 flex items-center gap-2"><Pill className="w-4 h-4 text-info" />Treatment Recommendations</h5>
                      <ul className="space-y-2">{result.treatment.map((item, i) => <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground"><div className="w-1.5 h-1.5 rounded-full bg-info mt-2 flex-shrink-0" />{item}</li>)}</ul>
                    </div>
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

export default DiseaseDetection;
