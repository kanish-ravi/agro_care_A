import express from "express";
import fetch from "node-fetch";
import { authRequired } from "../middleware/auth.js";
import User from "../models/User.js";

const router = express.Router();

router.get("/today", authRequired, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || !user.location?.lat || !user.location?.lon) {
      return res.status(400).json({ message: "User location not set" });
    }

    const { lat, lon } = user.location;
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true`;

    const resp = await fetch(url);
    const data = await resp.json();

    const current = data.current_weather || {};
    res.json({
      location: user.location.name,
      temperature: current.temperature,
      windSpeed: current.windspeed,
      weatherCode: current.weathercode,
      confidence: 0.9,
    });
  } catch (e) {
    console.error("Weather error", e);
    res.status(500).json({ message: "Weather fetch failed" });
  }
});

export default router;

