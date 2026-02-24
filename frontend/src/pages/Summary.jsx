import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  FileText,
  Trash2,
  Calendar,
} from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { apiGet, apiDelete } from "@/lib/api";

const Summary = () => {
  const { toast } = useToast();
  const [summaries, setSummaries] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [summaryToDelete, setSummaryToDelete] = useState(null);

  useEffect(() => {
    loadSummaries();
  }, []);

  const loadSummaries = async () => {
    try {
      setIsLoading(true);
      const data = await apiGet("/api/summary");
      setSummaries(data.summaries || []);
    } catch (e) {
      console.error("Load summaries error", e);
      toast({ title: "Error", description: "Failed to load summaries", variant: "destructive" });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!summaryToDelete) return;
    
    try {
      await apiDelete(`/api/summary/${summaryToDelete}`);
      toast({ title: "Success", description: "Summary deleted successfully" });
      loadSummaries();
      setDeleteDialogOpen(false);
      setSummaryToDelete(null);
    } catch (e) {
      toast({ title: "Error", description: "Failed to delete summary", variant: "destructive" });
    }
  };

  const getFeatureTypeColor = (type) => {
    const colors = {
      "Crop Risk Assessment": "bg-warning/20 text-warning",
      "Crop Suitability": "bg-success/20 text-success",
      "Yield Prediction": "bg-info/20 text-info",
      "Resource Planning": "bg-primary/20 text-primary",
      "Disease Detection": "bg-destructive/20 text-destructive",
      "Current Crop": "bg-green/20 text-green",
      "Market Prices": "bg-gold/20 text-gold",
      "Crops": "bg-emerald-100 text-emerald-800",
      "Profit & Loss": "bg-amber-100 text-amber-800",
      "Other": "bg-secondary text-secondary-foreground",
    };
    return colors[type] || colors["Other"];
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <DashboardHeader title="Saved Summaries" subtitle="View and manage your saved summaries" />
        <div className="p-4 lg:p-6">
          <Card>
            <CardContent className="flex items-center justify-center py-12">
              <p className="text-muted-foreground">Loading summaries...</p>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader title="Saved Summaries" subtitle="View and manage your saved summaries" />
      <div className="p-4 lg:p-6">
        {summaries.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <FileText className="w-16 h-16 text-muted-foreground mb-4" />
              <h3 className="text-xl font-semibold mb-2">No Summaries Yet</h3>
              <p className="text-muted-foreground text-center">
                Summaries will be automatically saved when you use features like Crop Risk Assessment, Crop Suitability, etc.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {summaries.map((summary) => (
              <motion.div
                key={summary._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="card"
              >
                <Card>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg mb-2">{summary.title}</CardTitle>
                        <div className="flex items-center gap-2 mb-2">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getFeatureTypeColor(summary.featureType)}`}>
                            {summary.featureType}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <Calendar className="w-3 h-3" />
                          {new Date(summary.createdAt).toLocaleDateString("en-US", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="prose prose-sm max-w-none">
                        <p className="text-sm text-muted-foreground whitespace-pre-wrap line-clamp-6">
                          {summary.content}
                        </p>
                      </div>
                      <div className="flex justify-end pt-2 border-t">
                        <AlertDialog open={deleteDialogOpen && summaryToDelete === summary._id} onOpenChange={(open) => {
                          if (!open) {
                            setDeleteDialogOpen(false);
                            setSummaryToDelete(null);
                          }
                        }}>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              className="text-destructive hover:text-destructive"
                              onClick={() => {
                                setSummaryToDelete(summary._id);
                                setDeleteDialogOpen(true);
                              }}
                            >
                              <Trash2 className="w-4 h-4 mr-2" />
                              Delete
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Summary?</AlertDialogTitle>
                              <AlertDialogDescription>
                                Are you sure you want to delete this summary? This action cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                                Delete
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Summary;
