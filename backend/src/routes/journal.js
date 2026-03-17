import express from "express";
import { authRequired } from "../middleware/auth.js";
import JournalEntry from "../models/JournalEntry.js";

const router = express.Router();

router.get("/", authRequired, async (req, res) => {
  try {
    const { from, to, cropId } = req.query || {};
    const q = { user: req.user.id };
    if (cropId) q.cropId = cropId;
    if (from || to) {
      q.date = {};
      if (from) q.date.$gte = new Date(from);
      if (to) q.date.$lte = new Date(to);
    }
    const entries = await JournalEntry.find(q).sort({ date: -1, createdAt: -1 }).limit(500).lean();
    res.json({ entries });
  } catch (e) {
    console.error("Get journal error", e?.message || e);
    res.status(500).json({ message: "Failed to load journal entries" });
  }
});

router.post("/", authRequired, async (req, res) => {
  try {
    const body = req.body || {};
    if (!body.content) return res.status(400).json({ message: "content is required" });
    const doc = await JournalEntry.create({
      user: req.user.id,
      cropId: body.cropId || null,
      date: body.date ? new Date(body.date) : new Date(),
      title: body.title || "",
      content: String(body.content),
      tags: Array.isArray(body.tags) ? body.tags.map((t) => String(t)) : [],
    });
    res.json({ entry: doc });
  } catch (e) {
    console.error("Create journal error", e?.message || e);
    res.status(500).json({ message: "Failed to create journal entry" });
  }
});

router.delete("/:id", authRequired, async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await JournalEntry.findOneAndDelete({ _id: id, user: req.user.id });
    if (!deleted) return res.status(404).json({ message: "Entry not found" });
    res.json({ ok: true });
  } catch (e) {
    console.error("Delete journal error", e?.message || e);
    res.status(500).json({ message: "Failed to delete journal entry" });
  }
});

export default router;

