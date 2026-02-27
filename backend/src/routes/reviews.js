import express from "express";
import Review from "../models/Review.js";
import { authRequired } from "../middleware/auth.js";

const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const limit = Math.max(1, Math.min(50, parseInt(req.query.limit || "12", 10) || 12));
    const reviews = await Review.find({})
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();
    res.json({ reviews });
  } catch (e) {
    console.error("Get reviews error", e?.message || e);
    res.status(500).json({ message: "Failed to load reviews" });
  }
});

router.get("/mine", authRequired, async (req, res) => {
  try {
    const reviews = await Review.find({ userId: req.user.id }).sort({ createdAt: -1 }).lean();
    res.json({ reviews });
  } catch (e) {
    console.error("Get my reviews error", e?.message || e);
    res.status(500).json({ message: "Failed to load your reviews" });
  }
});

router.post("/", authRequired, async (req, res) => {
  try {
    const { rating, comment, name } = req.body || {};
    const r = parseInt(rating, 10);
    if (!r || r < 1 || r > 5) return res.status(400).json({ message: "rating must be 1-5" });
    const c = String(comment || "").trim();
    if (!c) return res.status(400).json({ message: "comment required" });

    const review = await Review.create({
      userId: req.user.id,
      name: String(name || req.user.displayName || req.user.username || "Farmer").slice(0, 60),
      rating: r,
      comment: c.slice(0, 800),
    });
    res.json({ review });
  } catch (e) {
    console.error("Create review error", e?.message || e);
    res.status(500).json({ message: "Failed to add review" });
  }
});

router.delete("/:id", authRequired, async (req, res) => {
  try {
    const id = req.params.id;
    const review = await Review.findById(id);
    if (!review) return res.status(404).json({ message: "Review not found" });
    if (String(review.userId) !== String(req.user.id)) return res.status(403).json({ message: "Not allowed" });
    await Review.deleteOne({ _id: id });
    res.json({ ok: true });
  } catch (e) {
    console.error("Delete review error", e?.message || e);
    res.status(500).json({ message: "Failed to delete review" });
  }
});

export default router;

