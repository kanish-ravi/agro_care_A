import express from "express";
import { authRequired } from "../middleware/auth.js";
import Summary from "../models/Summary.js";

const router = express.Router();

// Get all summaries for user
router.get("/", authRequired, async (req, res) => {
  try {
    const summaries = await Summary.find({ user: req.user.id })
      .sort({ createdAt: -1 });
    res.json({ summaries });
  } catch (e) {
    console.error("Get summaries error", e);
    res.status(500).json({ message: "Failed to get summaries" });
  }
});

// Create or update a summary
router.post("/", authRequired, async (req, res) => {
  try {
    const { featureType, title, content, metadata, upsertKey } = req.body;
    
    if (!featureType || !title || !content) {
      return res.status(400).json({ message: "Feature type, title, and content are required" });
    }

    // When an upsertKey is provided, keep a single summary per (user, featureType, upsertKey)
    if (upsertKey) {
      const meta = metadata || {};
      meta.upsertKey = upsertKey;

      const summary = await Summary.findOneAndUpdate(
        { user: req.user.id, featureType, "metadata.upsertKey": upsertKey },
        {
          user: req.user.id,
          featureType,
          title,
          content,
          metadata: meta,
        },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      );

      return res.json({ summary });
    }

    const summary = await Summary.create({
      user: req.user.id,
      featureType,
      title,
      content,
      metadata: metadata || {},
    });

    res.json({ summary });
  } catch (e) {
    console.error("Create summary error", e);
    res.status(500).json({ message: "Failed to create summary" });
  }
});

// Get a specific summary
router.get("/:id", authRequired, async (req, res) => {
  try {
    const summary = await Summary.findOne({ _id: req.params.id, user: req.user.id });
    
    if (!summary) {
      return res.status(404).json({ message: "Summary not found" });
    }

    res.json({ summary });
  } catch (e) {
    console.error("Get summary error", e);
    res.status(500).json({ message: "Failed to get summary" });
  }
});

// Delete a summary
router.delete("/:id", authRequired, async (req, res) => {
  try {
    const summary = await Summary.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    
    if (!summary) {
      return res.status(404).json({ message: "Summary not found" });
    }

    res.json({ message: "Summary deleted successfully" });
  } catch (e) {
    console.error("Delete summary error", e);
    res.status(500).json({ message: "Failed to delete summary" });
  }
});

export default router;
