import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Star, Quote } from "lucide-react";
import { apiGet } from "@/lib/api";

const Stars = ({ rating = 0 }) => {
  const r = Math.max(0, Math.min(5, Number(rating) || 0));
  return (
    <div className="flex items-center gap-1">
      {Array.from({ length: 5 }).map((_, i) => (
        <Star
          key={i}
          className={`w-4 h-4 ${i < r ? "text-amber-500 fill-amber-500" : "text-amber-200"}`}
        />
      ))}
    </div>
  );
};

const ReviewsSection = () => {
  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState([]);

  useEffect(() => {
    let mounted = true;
    const load = async () => {
      setLoading(true);
      try {
        const data = await apiGet("/api/reviews?limit=9");
        if (!mounted) return;
        setReviews(data?.reviews || []);
      } catch {
        if (!mounted) return;
        setReviews([]);
      } finally {
        if (mounted) setLoading(false);
      }
    };
    load();
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <section id="reviews" className="py-20 md:py-28 bg-gradient-to-b from-emerald-50 via-background to-background">
      <div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center max-w-3xl mx-auto mb-14"
        >
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-display font-bold text-foreground mb-5">
            Farmers <span className="text-primary">Reviews</span>
          </h2>
          <p className="text-lg text-muted-foreground leading-relaxed">
            Real feedback saved permanently in AgroCare. Add your review from Dashboard → My Account → Settings.
          </p>
        </motion.div>

        {loading ? (
          <div className="flex items-center justify-center py-10">
            <div className="w-12 h-12 rounded-full border-4 border-emerald-200 border-t-emerald-600 animate-spin" />
          </div>
        ) : reviews.length === 0 ? (
          <div className="text-center text-muted-foreground py-10">
            No reviews yet.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {reviews.map((r, idx) => (
              <motion.div
                key={r._id || idx}
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: idx * 0.05 }}
                className="bg-card rounded-2xl border border-emerald-200/60 shadow-md hover:shadow-lg transition-shadow p-6 relative overflow-hidden"
              >
                <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-amber-200/40 blur-2xl" />
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-semibold text-foreground">{r.name || "Farmer"}</p>
                    <p className="text-xs text-muted-foreground">
                      {r.createdAt ? new Date(r.createdAt).toLocaleDateString() : ""}
                    </p>
                  </div>
                  <Quote className="w-5 h-5 text-emerald-700/70" />
                </div>
                <div className="mt-3">
                  <Stars rating={r.rating} />
                </div>
                <p className="mt-3 text-sm text-muted-foreground leading-relaxed">
                  {r.comment}
                </p>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
};

export default ReviewsSection;

