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

    const weatherApiKey = process.env.OPENWEATHER_API_KEY || "";
    
    if (!weatherApiKey) {
      // Fallback to Open-Meteo (no API key needed)
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${user.location.lat}&longitude=${user.location.lon}&current_weather=true&hourly=temperature_2m,relativehumidity_2m,precipitation`;
      const resp = await fetch(url);
      const data = await resp.json();

      const current = data.current_weather || {};
      res.json({
        location: user.location.name || `${user.location.city || ""}, ${user.location.state || ""}`,
        temperature: current.temperature,
        windSpeed: current.windspeed,
        weatherCode: current.weathercode,
        humidity: data.hourly?.relativehumidity_2m?.[0] || 60,
        rainfall: data.hourly?.precipitation?.[0] || 0,
        confidence: 0.9,
      });
      return;
    }

    // Use OpenWeatherMap if API key is available
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${user.location.lat}&lon=${user.location.lon}&appid=${weatherApiKey}&units=metric`;
    const resp = await fetch(url);
    
    if (!resp.ok) {
      throw new Error("Weather API error");
    }

    const data = await resp.json();
    res.json({
      location: user.location.name || `${user.location.city || ""}, ${user.location.state || ""}`,
      temperature: data.main.temp,
      humidity: data.main.humidity,
      windSpeed: data.wind?.speed || 0,
      condition: data.weather?.[0]?.main || "Clear",
      description: data.weather?.[0]?.description || "",
      rainfall: data.rain?.["1h"] || 0,
      confidence: 0.95,
    });
  } catch (e) {
    console.error("Weather error", e);
    res.status(500).json({ message: "Weather fetch failed" });
  }
});

export default router;
