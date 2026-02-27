import { useEffect, useMemo, useState } from "react";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Star, Trash2 } from "lucide-react";
import { apiDelete, apiGet, apiPost } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/hooks/use-toast";

const StarPicker = ({ value, onChange }) => {
  const v = Math.max(1, Math.min(5, Number(value) || 5));
  return (
    <div className="flex items-center gap-2">
      {Array.from({ length: 5 }).map((_, i) => {
        const n = i + 1;
        const active = n <= v;
        return (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className="p-1 rounded hover:bg-secondary transition-colors"
            aria-label={`Set rating ${n}`}
          >
            <Star className={`w-5 h-5 ${active ? "text-amber-500 fill-amber-500" : "text-amber-200"}`} />
          </button>
        );
      })}
    </div>
  );
};

const Settings = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [myReviews, setMyReviews] = useState([]);

  const [name, setName] = useState(user?.displayName || user?.username || "");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const loadMine = async () => {
    setLoading(true);
    try {
      const data = await apiGet("/api/reviews/mine");
      setMyReviews(data?.reviews || []);
    } catch (e) {
      setMyReviews([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMine();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const canSubmit = useMemo(() => {
    return (String(comment || "").trim().length >= 6) && rating >= 1 && rating <= 5;
  }, [comment, rating]);

  const submit = async (e) => {
    e.preventDefault();
    if (!canSubmit) return;
    setSubmitting(true);
    try {
      await apiPost("/api/reviews", { name, rating, comment });
      setComment("");
      toast({ title: "Review added", description: "Thanks! Your review is now visible on the Home page." });
      await loadMine();
    } catch (err) {
      toast({ title: "Error", description: err?.message || "Failed to add review", variant: "destructive" });
    } finally {
      setSubmitting(false);
    }
  };

  const remove = async (id) => {
    try {
      await apiDelete(`/api/reviews/${id}`);
      setMyReviews((prev) => prev.filter((r) => r._id !== id));
      toast({ title: "Deleted", description: "Review removed successfully." });
    } catch (err) {
      toast({ title: "Error", description: err?.message || "Failed to delete review", variant: "destructive" });
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader title="Settings" subtitle="Manage your account settings and submit your review" />
      <div className="p-6 space-y-6 max-w-5xl mx-auto w-full">
        <Card className="border-emerald-200/60">
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-3">
              <span>Add Review</span>
              <span className="text-xs text-muted-foreground">Saved in MongoDB</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Your name</Label>
                  <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g., Ranjith" />
                </div>
                <div className="space-y-2">
                  <Label>Rating</Label>
                  <StarPicker value={rating} onChange={setRating} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Comment</Label>
                <Textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your experience using AgroCare AI…"
                  className="min-h-[120px]"
                />
                <p className="text-xs text-muted-foreground">Minimum 6 characters.</p>
              </div>
              <Button
                type="submit"
                className="bg-primary hover:bg-primary/90"
                disabled={!canSubmit || submitting}
              >
                {submitting ? "Saving…" : "Submit Review"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>My Reviews</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-10">
                <div className="w-10 h-10 rounded-full border-4 border-emerald-200 border-t-emerald-600 animate-spin" />
              </div>
            ) : myReviews.length === 0 ? (
              <p className="text-sm text-muted-foreground">You haven’t added any review yet.</p>
            ) : (
              <div className="space-y-3">
                {myReviews.map((r) => (
                  <div key={r._id} className="p-4 rounded-xl border border-border flex items-start justify-between gap-4">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-semibold text-foreground">{r.name || user?.displayName || "Farmer"}</p>
                        <div className="flex items-center gap-1">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${i < (r.rating || 0) ? "text-amber-500 fill-amber-500" : "text-amber-200"}`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {r.createdAt ? new Date(r.createdAt).toLocaleString() : ""}
                      </p>
                      <p className="text-sm text-muted-foreground mt-2 whitespace-pre-wrap break-words">{r.comment}</p>
                    </div>
                    <Button variant="outline" size="icon" onClick={() => remove(r._id)} aria-label="Delete review">
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Settings;

