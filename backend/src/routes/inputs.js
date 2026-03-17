import express from "express";
import { authRequired } from "../middleware/auth.js";
import InputItem from "../models/InputItem.js";

const router = express.Router();

router.get("/", authRequired, async (req, res) => {
  try {
    const { purchased, overdueOnly } = req.query || {};
    const q = { user: req.user.id };
    if (typeof purchased === "string") q.purchased = purchased === "true";
    if (overdueOnly === "true") {
      q.purchased = false;
      q.dueDate = { $lte: new Date() };
    }
    const items = await InputItem.find(q).sort({ purchased: 1, dueDate: 1, createdAt: -1 }).limit(500).lean();
    res.json({ items });
  } catch (e) {
    console.error("Get inputs error", e?.message || e);
    res.status(500).json({ message: "Failed to load inputs" });
  }
});

router.post("/", authRequired, async (req, res) => {
  try {
    const body = req.body || {};
    if (!body.name) return res.status(400).json({ message: "name is required" });
    const doc = await InputItem.create({
      user: req.user.id,
      name: String(body.name).trim(),
      category: body.category || "fertilizer",
      quantity: body.quantity || "",
      notes: body.notes || "",
      imageData: body.imageData || "",
      buyLink: body.buyLink || "",
      rate: typeof body.rate === "number" ? body.rate : Number(body.rate || 0),
      dueDate: body.dueDate ? new Date(body.dueDate) : null,
      purchased: !!body.purchased,
    });
    res.json({ item: doc });
  } catch (e) {
    console.error("Create input error", e?.message || e);
    res.status(500).json({ message: "Failed to create input item" });
  }
});

router.put("/:id", authRequired, async (req, res) => {
  try {
    const { id } = req.params;
    const body = req.body || {};
    const updates = {};
    if (typeof body.name === "string") updates.name = body.name.trim();
    if (typeof body.category === "string") updates.category = body.category;
    if (typeof body.quantity === "string") updates.quantity = body.quantity;
    if (typeof body.notes === "string") updates.notes = body.notes;
    if (typeof body.imageData === "string") updates.imageData = body.imageData;
    if (typeof body.buyLink === "string") updates.buyLink = body.buyLink;
    if (typeof body.rate === "number") updates.rate = body.rate;
    if (body.dueDate) updates.dueDate = new Date(body.dueDate);
    if (typeof body.purchased === "boolean") updates.purchased = body.purchased;

    const item = await InputItem.findOneAndUpdate({ _id: id, user: req.user.id }, updates, { new: true });
    if (!item) return res.status(404).json({ message: "Item not found" });
    res.json({ item });
  } catch (e) {
    console.error("Update input error", e?.message || e);
    res.status(500).json({ message: "Failed to update input item" });
  }
});

router.delete("/:id", authRequired, async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await InputItem.findOneAndDelete({ _id: id, user: req.user.id });
    if (!deleted) return res.status(404).json({ message: "Item not found" });
    res.json({ ok: true });
  } catch (e) {
    console.error("Delete input error", e?.message || e);
    res.status(500).json({ message: "Failed to delete input item" });
  }
});

export default router;

