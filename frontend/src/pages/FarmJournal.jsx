import { useEffect, useMemo, useState } from "react";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { apiDelete, apiGet, apiPost } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { NotebookPen, Trash2 } from "lucide-react";

function isoDateOnly(d) {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x.toISOString().slice(0, 10);
}

const FarmJournal = () => {
  const { toast } = useToast();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    date: isoDateOnly(new Date()),
    title: "",
    content: "",
  });

  const load = async () => {
    setLoading(true);
    try {
      const data = await apiGet("/api/journal");
      setEntries(data.entries || []);
    } catch (e) {
      toast({ title: "Failed to load journal", description: e?.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const create = async (e) => {
    e.preventDefault();
    const content = form.content.trim();
    if (!content) return;
    setCreating(true);
    try {
      const data = await apiPost("/api/journal", {
        date: new Date(form.date).toISOString(),
        title: form.title.trim(),
        content,
      });
      if (data.entry) setEntries((prev) => [data.entry, ...prev]);
      setForm((p) => ({ ...p, title: "", content: "" }));
      toast({ title: "Saved", description: "Journal entry added." });
    } catch (e2) {
      toast({ title: "Failed", description: e2?.message, variant: "destructive" });
    } finally {
      setCreating(false);
    }
  };

  const remove = async (id) => {
    try {
      await apiDelete(`/api/journal/${encodeURIComponent(id)}`);
      setEntries((prev) => prev.filter((x) => x._id !== id));
      toast({ title: "Deleted", description: "Entry removed." });
    } catch (e) {
      toast({ title: "Delete failed", description: e?.message, variant: "destructive" });
    }
  };

  const grouped = useMemo(() => {
    const byDay = new Map();
    for (const e of entries) {
      const k = isoDateOnly(e.date);
      if (!byDay.has(k)) byDay.set(k, []);
      byDay.get(k).push(e);
    }
    return Array.from(byDay.entries()).sort((a, b) => (a[0] < b[0] ? 1 : -1));
  }, [entries]);

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader title="Farm Journal" subtitle="Daily notes for your farm work and observations" />
      <div className="p-4 lg:p-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-1 bg-gradient-to-br from-emerald-50 via-green-50 to-amber-50 border-emerald-200/70">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <NotebookPen className="w-5 h-5 text-primary" />
              New Entry
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={create} className="space-y-4">
              <div className="space-y-2">
                <Label>Date</Label>
                <Input type="date" value={form.date} onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))} />
              </div>
              <div className="space-y-2">
                <Label>Title (optional)</Label>
                <Input value={form.title} onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))} placeholder="e.g., Vegetative day 12" />
              </div>
              <div className="space-y-2">
                <Label>Notes</Label>
                <Textarea value={form.content} onChange={(e) => setForm((p) => ({ ...p, content: e.target.value }))} placeholder="Write observations: pests, rainfall, fertilizer applied, labor cost, etc." />
              </div>
              <Button type="submit" disabled={creating} className="w-full">
                {creating ? "Saving..." : "Save Entry"}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Entries</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-sm text-muted-foreground">Loading...</p>
            ) : entries.length === 0 ? (
              <p className="text-sm text-muted-foreground">No entries yet. Add your first note.</p>
            ) : (
              <div className="space-y-5">
                {grouped.map(([day, list]) => (
                  <div key={day}>
                    <p className="text-xs font-semibold text-muted-foreground mb-2">{new Date(day).toLocaleDateString()}</p>
                    <div className="space-y-2">
                      {list.map((e) => (
                        <div key={e._id} className="rounded-xl border bg-card p-4">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <p className="font-semibold truncate">{e.title || "Journal entry"}</p>
                              <p className="text-xs text-muted-foreground">{new Date(e.createdAt).toLocaleString()}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() => remove(e._id)}
                              className="shrink-0 inline-flex items-center justify-center rounded-md p-2 hover:bg-destructive/10 text-destructive"
                              aria-label="Delete entry"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <p className="mt-3 text-sm text-foreground whitespace-pre-wrap">{e.content}</p>
                        </div>
                      ))}
                    </div>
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

export default FarmJournal;

