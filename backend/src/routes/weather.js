import express from "express";
import fetch from "node-fetch";
import { authRequired } from "../middleware/auth.js";
import User from "../models/User.js";

const router = express.Router();

async function fetchWithRetry(url, options = {}, retries = 2, timeoutMs = 8000) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const resp = await fetch(url, { ...options, signal: controller.signal });
      clearTimeout(timer);
      if (!resp.ok) {
        throw new Error(`HTTP ${resp.status}`);
      }
      return await resp.json();
    } catch (err) {
      clearTimeout(timer);
      if (attempt === retries) {
        console.error("Weather fetch failed after retries", err);
        return null;
      }
    }
  }
  return null;
}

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
      const data = await fetchWithRetry(url);
      if (!data) {
        return res
          .status(503)
          .json({ message: "Weather data temporarily unavailable." });
      }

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
    const data = await fetchWithRetry(url);
    if (!data) {
      return res
        .status(503)
        .json({ message: "Weather data temporarily unavailable." });
    }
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
    res
      .status(500)
      .json({ message: "Weather data temporarily unavailable." });
  }
});

// Get weather forecast (5-day)
router.get("/forecast", authRequired, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || !user.location?.lat || !user.location?.lon) {
      return res.status(400).json({ message: "User location not set" });
    }

    const weatherApiKey = process.env.OPENWEATHER_API_KEY || "";
    
    if (!weatherApiKey) {
      // Fallback to Open-Meteo
      const url = `https://api.open-meteo.com/v1/forecast?latitude=${user.location.lat}&longitude=${user.location.lon}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,weathercode&timezone=auto`;
      const data = await fetchWithRetry(url);
      if (!data) {
        return res
          .status(503)
          .json({ message: "Weather data temporarily unavailable." });
      }

      const forecast = (data.daily?.time || []).slice(0, 5).map((date, i) => ({
        date,
        maxTemp: data.daily.temperature_2m_max[i],
        minTemp: data.daily.temperature_2m_min[i],
        precipitation: data.daily.precipitation_sum[i] || 0,
        weatherCode: data.daily.weathercode[i],
      }));

      res.json({ forecast });
      return;
    }

    // Use OpenWeatherMap
    const url = `https://api.openweathermap.org/data/2.5/forecast?lat=${user.location.lat}&lon=${user.location.lon}&appid=${weatherApiKey}&units=metric`;
    const data = await fetchWithRetry(url);
    if (!data) {
      return res
        .status(503)
        .json({ message: "Weather data temporarily unavailable." });
    }
    const forecast = [];
    const dailyData = {};

    // Group by date
    data.list.forEach((item) => {
      const date = item.dt_txt.split(" ")[0];
      if (!dailyData[date]) {
        dailyData[date] = {
          date,
          temps: [],
          precipitation: [],
          conditions: [],
        };
      }
      dailyData[date].temps.push(item.main.temp);
      dailyData[date].precipitation.push(item.rain?.["3h"] || 0);
      dailyData[date].conditions.push(item.weather[0].main);
    });

    // Process into daily forecast
    Object.values(dailyData).slice(0, 5).forEach((day) => {
      forecast.push({
        date: day.date,
        maxTemp: Math.max(...day.temps),
        minTemp: Math.min(...day.temps),
        precipitation: day.precipitation.reduce((a, b) => a + b, 0),
        condition: day.conditions[Math.floor(day.conditions.length / 2)],
      });
    });

    res.json({ forecast });
  } catch (e) {
    console.error("Forecast error", e);
    res
      .status(500)
      .json({ message: "Weather data temporarily unavailable." });
  }
});

export default router;
