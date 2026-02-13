import express from "express";
import fetch from "node-fetch";

const router = express.Router();

const FLASK_BASE_URL = process.env.FLASK_BASE_URL || "http://localhost:8000";

router.post("/crop-advisor", async (req, res) => {
  try {
    const resp = await fetch(`${FLASK_BASE_URL}/ai/crop-advisor`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req.body || {}),
    });
    const data = await resp.json();
    res.status(resp.status).json(data);
  } catch (e) {
    console.error("AI crop-advisor error", e);
    res.status(500).json({ message: "AI advisor failed" });
  }
});

router.post("/disease-detect", async (req, res) => {
  try {
    const resp = await fetch(`${FLASK_BASE_URL}/ai/disease-detect`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req.body || {}),
    });
    const data = await resp.json();
    res.status(resp.status).json(data);
  } catch (e) {
    console.error("AI disease-detect error", e);
    res.status(500).json({ message: "AI disease detection failed" });
  }
});

router.post("/chatbot", async (req, res) => {
  try {
    const resp = await fetch(`${FLASK_BASE_URL}/ai/chatbot`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req.body || {}),
    });
    const data = await resp.json();
    res.status(resp.status).json(data);
  } catch (e) {
    console.error("AI chatbot error", e);
    res.status(500).json({ message: "Chatbot failed" });
  }
});

export default router;

