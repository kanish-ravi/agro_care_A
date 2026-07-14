import { useState, useRef } from "react";
import { motion } from "framer-motion";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import PageTransition from "@/components/ui/PageTransition";
import EmptyState from "@/components/ui/EmptyState";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Camera,
  Upload,
  AlertTriangle,
  CheckCircle,
  Leaf,
  Bug,
  Pill,
  Lightbulb,
  X,
  RefreshCw,
  FileDown,
  FlaskConical,
} from "lucide-react";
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
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef(null);
  const [formData, setFormData] = useState({
    cropType: "",
    customCropType: "",
  });

  const readFile = (file) => {
    if (!file || !file.type.startsWith("image/")) {
      toast({
        title: "Invalid file",
        description: "Please upload an image (JPG, PNG, or WEBP).",
        variant: "destructive",
      });
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      setSelectedImage(e.target?.result);
      setResult(null);
    };
    reader.readAsDataURL(file);
  };

  const handleImageSelect = (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) readFile(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) readFile(file);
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
      toast({
        title: "Analysis Complete!",
        description: "Disease detected and treatment recommendations ready.",
      });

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
      toast({
        title: "Error",
        description: err?.message || "Failed to analyze image",
        variant: "destructive",
      });
    }
    setIsLoading(false);
  };

  const scanAgain = () => {
    setSelectedImage(null);
    setResult(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const downloadReport = () => {
    if (!result) return;
    const crop =
      formData.cropType === "Others" ? formData.customCropType : formData.cropType;
    const text = [
      "AgroCare AI — Disease Detection Report",
      `Date: ${new Date().toLocaleString()}`,
      `Crop: ${crop}`,
      `Disease: ${result.disease}`,
      `Severity: ${result.severity}`,
      `Confidence: ${result.confidence}%`,
      "",
      "Cause:",
      result.cause || "—",
      "",
      "Symptoms / Details:",
      Array.isArray(result.symptoms) ? result.symptoms.join("\n") : result.cause || "—",
      "",
      "Treatment:",
      ...(result.treatment || []).map((t) => `• ${t}`),
      "",
      "Preventive Measures:",
      ...(result.prevention || []).map((p) => `• ${p}`),
      "",
      result.fertilizer ? `Suitable Fertilizer: ${result.fertilizer}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `agrocare-disease-report-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: "Report downloaded", description: "Save or print this file as PDF from your device." });
  };

  const getSeverityVariant = (severity) => {
    switch (severity) {
      case "Low":
        return "badge-risk-low";
      case "Medium":
        return "badge-risk-medium";
      case "High":
        return "badge-risk-high";
      default:
        return "badge-risk-medium";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader
        title="Disease Detection"
        subtitle="Upload a leaf image for AI-powered analysis"
      />
      <PageTransition className="page-shell">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4 }}
            className="space-y-4"
          >
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Camera className="w-5 h-5 text-primary" /> Upload Leaf Image
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Crop Type</Label>
                  <Select
                    value={formData.cropType}
                    onValueChange={(v) =>
                      setFormData({ ...formData, cropType: v, customCropType: "" })
                    }
                  >
                    <SelectTrigger className="rounded-xl h-11">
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
                      className="rounded-xl h-11"
                      required
                    />
                  )}
                </div>

                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleImageSelect}
                  accept="image/*"
                  className="hidden"
                />

                {!selectedImage ? (
                  <div
                    role="button"
                    tabIndex={0}
                    aria-label="Upload crop leaf image"
                    onClick={() => fileInputRef.current?.click()}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") fileInputRef.current?.click();
                    }}
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    className={`border-2 border-dashed rounded-2xl p-10 sm:p-14 text-center cursor-pointer transition-all ${
                      isDragging
                        ? "border-primary bg-primary/5 scale-[1.01]"
                        : "border-border hover:border-primary/50 hover:bg-muted/40"
                    }`}
                  >
                    <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
                      <Upload className="w-8 h-8 text-primary" />
                    </div>
                    <h3 className="text-lg font-semibold mb-1">Drag & drop leaf image</h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      or click to browse from your device
                    </p>
                    <p className="text-xs text-muted-foreground">JPG, PNG, WEBP · Max 10MB</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="relative overflow-hidden rounded-2xl border border-border">
                      <img
                        src={selectedImage}
                        alt="Selected crop leaf"
                        className="w-full h-64 object-cover"
                      />
                      <button
                        type="button"
                        onClick={scanAgain}
                        aria-label="Remove image"
                        className="absolute top-3 right-3 w-9 h-9 rounded-full bg-background/90 backdrop-blur-sm flex items-center justify-center hover:bg-background shadow-sm border border-border"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <Button
                        variant="outline"
                        className="flex-1 rounded-xl"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        Change Image
                      </Button>
                      <Button
                        className="flex-1 rounded-xl"
                        onClick={handleAnalyze}
                        disabled={isLoading}
                      >
                        {isLoading ? (
                          <span className="flex items-center gap-2">
                            <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                            Analyzing...
                          </span>
                        ) : (
                          <span className="flex items-center gap-2">
                            <Camera className="w-4 h-4" /> Analyze Image
                          </span>
                        )}
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="shadow-sm">
              <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-base">
                  <Lightbulb className="w-5 h-5 text-warning" /> Tips for Best Results
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {[
                    "Take clear, well-lit photos of affected leaves",
                    "Include both healthy and affected parts if possible",
                    "Avoid blurry or shadowy images",
                    "Capture from multiple angles for better accuracy",
                  ].map((tip) => (
                    <li key={tip} className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-success mt-0.5 flex-shrink-0" />
                      {tip}
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
          >
            <Card className="h-full shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  <Bug className="w-5 h-5 text-primary" /> Prediction Card
                </CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="flex flex-col items-center justify-center py-16 gap-4">
                    <div className="relative w-20 h-20">
                      <div className="absolute inset-0 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
                      <div className="absolute inset-3 rounded-full bg-primary/10 flex items-center justify-center">
                        <Leaf className="w-6 h-6 text-primary animate-pulse" />
                      </div>
                    </div>
                    <p className="text-sm font-medium">Running AI disease analysis...</p>
                    <p className="text-xs text-muted-foreground">This usually takes a few seconds</p>
                  </div>
                ) : !result ? (
                  <EmptyState
                    icon={Leaf}
                    title="No analysis yet"
                    description="Upload a crop leaf image and click analyze to detect diseases and get treatment recommendations."
                    className="border-0 bg-transparent"
                  />
                ) : (
                  <div className="space-y-5">
                    <div className="p-4 rounded-2xl border border-destructive/20 bg-destructive/5">
                      <div className="flex items-start justify-between gap-3 mb-3">
                        <div className="flex items-start gap-3">
                          <div className="w-12 h-12 rounded-xl bg-destructive/15 flex items-center justify-center shrink-0">
                            <AlertTriangle className="w-6 h-6 text-destructive" />
                          </div>
                          <div>
                            <h4 className="font-bold text-lg leading-tight">{result.disease}</h4>
                            <span className={`inline-block mt-2 ${getSeverityVariant(result.severity)}`}>
                              {result.severity} Severity
                            </span>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-2xl font-bold text-primary">{result.confidence}%</div>
                          <div className="text-xs text-muted-foreground">Confidence</div>
                        </div>
                      </div>
                      <Progress value={result.confidence} className="h-2" />
                    </div>

                    <div>
                      <h5 className="font-semibold mb-2 flex items-center gap-2 text-sm">
                        <Bug className="w-4 h-4 text-warning" /> Symptoms / Cause
                      </h5>
                      <p className="text-sm text-muted-foreground leading-relaxed">{result.cause}</p>
                    </div>

                    <div>
                      <h5 className="font-semibold mb-2 flex items-center gap-2 text-sm">
                        <Pill className="w-4 h-4 text-info" /> Recommended Treatment
                      </h5>
                      <ul className="space-y-2">
                        {(result.treatment || []).map((item, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                            <span className="w-1.5 h-1.5 rounded-full bg-info mt-2 shrink-0" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h5 className="font-semibold mb-2 flex items-center gap-2 text-sm">
                        <CheckCircle className="w-4 h-4 text-success" /> Preventive Measures
                      </h5>
                      <ul className="space-y-2">
                        {(result.prevention || []).map((item, i) => (
                          <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                            <span className="w-1.5 h-1.5 rounded-full bg-success mt-2 shrink-0" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {result.fertilizer && (
                      <div className="rounded-xl border border-border bg-muted/40 p-3 flex items-start gap-2">
                        <FlaskConical className="w-4 h-4 text-primary mt-0.5" />
                        <div>
                          <p className="text-xs text-muted-foreground">Suitable Fertilizer</p>
                          <p className="text-sm font-medium">{result.fertilizer}</p>
                        </div>
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row gap-3 pt-1">
                      <Button variant="outline" className="flex-1 rounded-xl" onClick={downloadReport}>
                        <FileDown className="w-4 h-4" /> Download Report
                      </Button>
                      <Button className="flex-1 rounded-xl" onClick={scanAgain}>
                        <RefreshCw className="w-4 h-4" /> Scan Again
                      </Button>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </PageTransition>
    </div>
  );
};

export default DiseaseDetection;
