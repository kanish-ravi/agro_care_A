import { useEffect, useMemo, useState } from "react";
import DashboardHeader from "@/components/dashboard/DashboardHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { apiDelete, apiGet, apiPost, apiPut } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import { AlertCircle, Check, ExternalLink, ShoppingCart, Trash2, X } from "lucide-react";

const categoryOptions = [
  { value: "fertilizer", label: "Fertilizer" },
  { value: "pesticide", label: "Pesticide" },
  { value: "seed", label: "Seed" },
  { value: "tool", label: "Tool" },
];

const AgroInputs = () => {
  const { toast } = useToast();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [form, setForm] = useState({
    name: "",
    category: "fertilizer",
    quantity: "",
    rate: "",
    dueDate: "",
    buyLink: "",
    imageData: "",
  });
  const [imagePreview, setImagePreview] = useState("");

  const load = async () => {
    setLoading(true);
    try {
      const data = await apiGet("/api/inputs");
      setItems(data.items || []);
    } catch (e) {
      toast({ title: "Failed to load list", description: e?.message, variant: "destructive" });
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
    const name = form.name.trim();
    if (!name) return;
    setCreating(true);
    try {
      const payload = {
        ...form,
        name,
        rate: form.rate ? Number(form.rate) : 0,
        dueDate: form.dueDate ? new Date(form.dueDate).toISOString() : null,
      };
      const data = await apiPost("/api/inputs", payload);
      if (data.item) setItems((prev) => [data.item, ...prev]);
      setForm((p) => ({ ...p, name: "", quantity: "", buyLink: "", rate: "", dueDate: "", imageData: "" }));
      setImagePreview("");
      toast({ title: "Added", description: "Item added to your purchase list." });
    } catch (e2) {
      toast({ title: "Failed", description: e2?.message, variant: "destructive" });
    } finally {
      setCreating(false);
    }
  };

  const togglePurchased = async (item) => {
    try {
      const data = await apiPut(`/api/inputs/${encodeURIComponent(item._id)}`, { purchased: !item.purchased });
      if (data.item) setItems((prev) => prev.map((x) => (x._id === item._id ? data.item : x)));
    } catch (e) {
      toast({ title: "Update failed", description: e?.message, variant: "destructive" });
    }
  };

  const remove = async (id) => {
    try {
      await apiDelete(`/api/inputs/${encodeURIComponent(id)}`);
      setItems((prev) => prev.filter((x) => x._id !== id));
      toast({ title: "Deleted", description: "Item removed." });
    } catch (e) {
      toast({ title: "Delete failed", description: e?.message, variant: "destructive" });
    }
  };

  const stats = useMemo(() => {
    const total = items.length;
    const done = items.filter((x) => x.purchased).length;
    return { total, done };
  }, [items]);

  return (
    <div className="min-h-screen bg-background">
      <DashboardHeader
        title="Agro Inputs"
        subtitle="Purchase list with dates and rate, connected to dashboard calendar"
      />
      <div className="page-shell grid grid-cols-1 lg:grid-cols-5 gap-8">
        <Card className="lg:col-span-2 bg-gradient-to-br from-emerald-50 via-green-50 to-amber-50 border-emerald-200/70">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-primary" />
              Add Item
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={create} className="space-y-4">
              <div className="space-y-2">
                <Label>Item name</Label>
                <Input
                  value={form.name}
                  onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                  placeholder="e.g., Urea 46%, DAP, neem oil, seed packets"
                />
              </div>
              <div className="space-y-2">
                <Label>Category</Label>
                <Select value={form.category} onValueChange={(v) => setForm((p) => ({ ...p, category: v }))}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categoryOptions.map((c) => (
                      <SelectItem key={c.value} value={c.value}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Quantity (optional)</Label>
                <Input
                  value={form.quantity}
                  onChange={(e) => setForm((p) => ({ ...p, quantity: e.target.value }))}
                  placeholder="e.g., 2 bags, 10kg"
                />
              </div>
              <div className="space-y-2">
                <Label>Needed date (shows in dashboard calendar)</Label>
                <Input
                  type="date"
                  value={form.dueDate}
                  onChange={(e) => setForm((p) => ({ ...p, dueDate: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label>Rate per unit (₹)</Label>
                <Input
                  type="number"
                  min="0"
                  step="0.01"
                  value={form.rate}
                  onChange={(e) => setForm((p) => ({ ...p, rate: e.target.value }))}
                  placeholder="e.g., 950"
                />
              </div>
              <div className="space-y-2">
                <Label>Upload image (optional)</Label>
                <Input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = () => {
                      const data = typeof reader.result === "string" ? reader.result : "";
                      setForm((p) => ({ ...p, imageData: data }));
                      setImagePreview(data);
                    };
                    reader.readAsDataURL(file);
                  }}
                />
                {imagePreview && (
                  <div className="mt-2 rounded-xl border bg-card p-3 flex items-center gap-3">
                    <img src={imagePreview} alt="" className="w-12 h-12 rounded-lg object-cover" />
                    <p className="text-xs text-muted-foreground">Preview</p>
                  </div>
                )}
              </div>
              <div className="space-y-2">
                <Label>Buy link (optional)</Label>
                <Input
                  value={form.buyLink}
                  onChange={(e) => setForm((p) => ({ ...p, buyLink: e.target.value }))}
                  placeholder="Paste product link (Amazon/Flipkart/local store)"
                />
              </div>
              <Button type="submit" disabled={creating} className="w-full">
                {creating ? "Adding..." : "Add to list"}
              </Button>
              <div className="text-xs text-muted-foreground">
                {stats.done}/{stats.total} purchased
              </div>
            </form>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3 w-full">
          <CardHeader>
            <CardTitle>My Purchase List</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="text-sm text-muted-foreground">Loading...</p>
            ) : items.length === 0 ? (
              <p className="text-sm text-muted-foreground">No items yet. Add urea/fertilizer/tools and track purchases.</p>
            ) : (
              <div className="space-y-3">
                {items.some((it) => !it.purchased) && (
                  <div className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    <span>
                      Yet not purchased:&nbsp;
                      {items
                        .filter((it) => !it.purchased)
                        .map((it) => it.name)
                        .join(", ")}
                    </span>
                  </div>
                )}
              <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-2 gap-5">
                  {items.map((it) => (
                    <div
                      key={it._id}
                      className={[
                        "relative rounded-2xl border bg-card overflow-hidden shadow-sm",
                        "transition-all hover:shadow-md",
                        it.purchased ? "border-emerald-300" : "border-border",
                      ].join(" ")}
                    >
                    <button
                      type="button"
                      onClick={() => remove(it._id)}
                      className="absolute right-3 top-3 inline-flex items-center justify-center rounded-full w-8 h-8 bg-white/85 hover:bg-white border border-border text-muted-foreground hover:text-destructive"
                      aria-label="Delete item"
                      title="Delete"
                    >
                      <X className="w-4 h-4" />
                    </button>

                    <div className="p-5 flex items-start gap-4">
                      {it.imageData ? (
                        <img
                          src={it.imageData}
                          alt=""
                          className="w-16 h-16 rounded-2xl border bg-secondary object-cover"
                        />
                      ) : (
                        <div className="w-16 h-16 rounded-2xl border bg-gradient-to-br from-emerald-700 via-emerald-600 to-amber-400 flex items-center justify-center text-white font-extrabold text-xl shadow-sm">
                          {it.name?.slice?.(0, 1)?.toUpperCase?.() || "₹"}
                        </div>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold truncate text-base">{it.name}</p>
                        <p className="text-xs text-muted-foreground capitalize">{it.category}</p>
                        {it.quantity && <p className="text-xs text-muted-foreground">Qty: {it.quantity}</p>}
                        {it.dueDate && (
                          <p className="text-[11px] text-muted-foreground">
                            Needed on {new Date(it.dueDate).toLocaleDateString()}
                          </p>
                        )}
                      </div>
                    </div>
                    {typeof it.rate === "number" && it.rate > 0 && (
                      <div className="px-5 -mt-2 pb-2">
                        <div className="inline-flex items-baseline gap-2 rounded-full bg-emerald-50 border border-emerald-200 px-4 py-1.5">
                          <span className="text-[11px] font-semibold text-emerald-700">RATE</span>
                          <span className="text-xl font-extrabold text-emerald-800">
                            ₹{it.rate.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    )}
                    <div className="px-5 pb-5 flex items-center justify-between gap-2">
                      <Button
                        type="button"
                        variant={it.purchased ? "secondary" : "default"}
                        onClick={() => togglePurchased(it)}
                        className="rounded-full flex-1"
                      >
                        <Check className="w-4 h-4 mr-2" />
                        {it.purchased ? "Purchased" : "Mark purchased"}
                      </Button>
                      <div className="flex items-center gap-2">
                        {it.buyLink && (
                          <a
                            href={it.buyLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center justify-center rounded-md p-2 hover:bg-secondary"
                            aria-label="Open buy link"
                          >
                            <ExternalLink className="w-4 h-4 text-primary" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AgroInputs;

