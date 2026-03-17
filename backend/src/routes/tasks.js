import express from "express";
import { authRequired } from "../middleware/auth.js";
import Task from "../models/Task.js";

const router = express.Router();

router.get("/", authRequired, async (req, res) => {
  try {
    const { from, to, cropId, completed } = req.query || {};
    const q = { user: req.user.id };
    if (typeof completed === "string") q.completed = completed === "true";
    if (cropId) q.cropId = cropId;

    if (from || to) {
      q.dueDate = {};
      if (from) q.dueDate.$gte = new Date(from);
      if (to) q.dueDate.$lte = new Date(to);
    }

    const tasks = await Task.find(q).sort({ dueDate: 1, createdAt: -1 }).limit(500).lean();
    res.json({ tasks });
  } catch (e) {
    console.error("Get tasks error", e?.message || e);
    res.status(500).json({ message: "Failed to load tasks" });
  }
});

router.post("/", authRequired, async (req, res) => {
  try {
    const body = req.body || {};
    if (!body.title || !body.dueDate) return res.status(400).json({ message: "title and dueDate are required" });
    const doc = await Task.create({
      user: req.user.id,
      cropId: body.cropId || null,
      title: String(body.title).trim(),
      notes: body.notes || "",
      category: body.category || "general",
      dueDate: new Date(body.dueDate),
      completed: !!body.completed,
    });
    res.json({ task: doc });
  } catch (e) {
    console.error("Create task error", e?.message || e);
    res.status(500).json({ message: "Failed to create task" });
  }
});

router.put("/:id", authRequired, async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body || {};
    const updates = {};
    if (typeof body.title === "string") updates.title = body.title.trim();
    if (typeof body.notes === "string") updates.notes = body.notes;
    if (typeof body.category === "string") updates.category = body.category;
    if (typeof body.completed === "boolean") updates.completed = body.completed;
    if (body.dueDate) updates.dueDate = new Date(body.dueDate);
    if ("cropId" in body) updates.cropId = body.cropId || null;

    const task = await Task.findOneAndUpdate({ _id: id, user: req.user.id }, updates, { new: true });
    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json({ task });
  } catch (e) {
    console.error("Update task error", e?.message || e);
    res.status(500).json({ message: "Failed to update task" });
  }
});

router.delete("/:id", authRequired, async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Task.findOneAndDelete({ _id: id, user: req.user.id });
    if (!deleted) return res.status(404).json({ message: "Task not found" });
    res.json({ ok: true });
  } catch (e) {
    console.error("Delete task error", e?.message || e);
    res.status(500).json({ message: "Failed to delete task" });
  }
});

export default router;

