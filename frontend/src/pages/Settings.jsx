import { useEffect, useMemo, useState } from "react";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import PageTransition from "@/components/ui/PageTransition";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Star, Trash2, Moon, Sun, Bell, User, LogOut } from "lucide-react";
import { apiDelete, apiGet, apiPost } from "@/lib/api";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/contexts/ThemeContext";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";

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
            className="p-1 rounded-lg hover:bg-muted transition-colors"
            aria-label={`Set rating ${n}`}
          >
            <Star className={`w-5 h-5 ${active ? "text-amber-500 fill-amber-500" : "text-muted-foreground/40"}`} />
          </button>
        );
      })}
    </div>
  );
};

const Settings = () => {
  const { user, signOut } = useAuth();
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [myReviews, setMyReviews] = useState([]);
  const [notifEnabled, setNotifEnabled] = useState(
    () => localStorage.getItem("agrocare_notif") !== "off",
  );

  const [name, setName] = useState(user?.displayName || user?.username || "");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");

  const loadMine = async () => {
    setLoading(true);
    try {
      const data = await apiGet("/api/reviews/mine");
      setMyReviews(data?.reviews || []);
    } catch {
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
    return String(comment || "").trim().length >= 6 && rating >= 1 && rating <= 5;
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

  const toggleNotif = (on) => {
    setNotifEnabled(on);
    localStorage.setItem("agrocare_notif", on ? "on" : "off");
    toast({
      title: on ? "Notifications enabled" : "Notifications muted",
      description: on ? "Smart alerts will show on login." : "Alert preference saved on this device.",
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader title="Settings" subtitle="Theme, notifications, account & reviews" />
      <PageTransition className="page-shell max-w-5xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                {theme === "dark" ? <Moon className="w-5 h-5 text-primary" /> : <Sun className="w-5 h-5 text-primary" />}
                Appearance
              </CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-sm">Dark mode</p>
                <p className="text-xs text-muted-foreground">Preference is saved on this device</p>
              </div>
              <Switch
                checked={theme === "dark"}
                onCheckedChange={(on) => setTheme(on ? "dark" : "light")}
                aria-label="Toggle dark mode"
              />
            </CardContent>
          </Card>

          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Bell className="w-5 h-5 text-primary" /> Notifications
              </CardTitle>
            </CardHeader>
            <CardContent className="flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-sm">Smart alerts</p>
                <p className="text-xs text-muted-foreground">Weather, irrigation & market tips</p>
              </div>
              <Switch checked={notifEnabled} onCheckedChange={toggleNotif} aria-label="Toggle notifications" />
            </CardContent>
          </Card>

          <Card className="shadow-sm md:col-span-2">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <User className="w-5 h-5 text-primary" /> Account
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <p className="text-xs text-muted-foreground">Signed in as</p>
                <p className="font-semibold">{user?.displayName || user?.username}</p>
                <p className="text-sm text-muted-foreground">{user?.email}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button variant="outline" className="rounded-xl" onClick={() => navigate("/dashboard/profile")}>
                  Edit Profile
                </Button>
                <Button
                  variant="destructive"
                  className="rounded-xl"
                  onClick={() => {
                    signOut();
                    navigate("/auth");
                  }}
                >
                  <LogOut className="w-4 h-4" /> Logout
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center justify-between gap-3 text-lg">
              <span>Add Review</span>
              <span className="text-xs font-normal text-muted-foreground">Shown on homepage</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Your name</Label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="e.g., Ranjith"
                    className="rounded-xl h-11"
                  />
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
                  className="min-h-[120px] rounded-xl"
                />
                <p className="text-xs text-muted-foreground">Minimum 6 characters.</p>
              </div>
              <Button type="submit" className="rounded-xl" disabled={!canSubmit || submitting}>
                {submitting ? "Saving…" : "Submit Review"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">My Reviews</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-10">
                <div className="w-10 h-10 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
              </div>
            ) : myReviews.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                You haven&apos;t added any review yet.
              </p>
            ) : (
              <div className="space-y-3">
                {myReviews.map((r) => (
                  <div
                    key={r._id}
                    className="p-4 rounded-xl border border-border flex items-start justify-between gap-4 bg-muted/20"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-foreground">
                          {r.name || user?.displayName || "Farmer"}
                        </p>
                        <div className="flex items-center gap-1">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star
                              key={i}
                              className={`w-4 h-4 ${
                                i < (r.rating || 0)
                                  ? "text-amber-500 fill-amber-500"
                                  : "text-muted-foreground/30"
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {r.createdAt ? new Date(r.createdAt).toLocaleString() : ""}
                      </p>
                      <p className="text-sm text-muted-foreground mt-2 whitespace-pre-wrap break-words">
                        {r.comment}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      size="icon"
                      className="rounded-xl shrink-0"
                      onClick={() => remove(r._id)}
                      aria-label="Delete review"
                    >
                      <Trash2 className="w-4 h-4 text-destructive" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </PageTransition>
    </div>
  );
};

export default Settings;
