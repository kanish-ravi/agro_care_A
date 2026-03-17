import express from "express";
import fetch from "node-fetch";
import { authRequired } from "../middleware/auth.js";
import CurrentCrop from "../models/CurrentCrop.js";
import Recommendation from "../models/Recommendation.js";
import User from "../models/User.js";

const router = express.Router();

async function fetchWithRetry(url, options = {}, retries = 2, timeoutMs = 8000) {
  for (let attempt = 0; attempt <= retries; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const resp = await fetch(url, { ...options, signal: controller.signal });
      clearTimeout(timer);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      return await resp.json();
    } catch (e) {
      clearTimeout(timer);
      if (attempt === retries) {
        console.error("Recommendation weather fetch failed", e?.message || e);
        return null;
      }
    }
  }
  return null;
}

function clamp(n, a, b) {
  return Math.max(a, Math.min(b, n));
}

function levelFromScore(score) {
  if (score >= 80) return "Healthy";
  if (score >= 50) return "Moderate";
  return "High Risk";
}

async function getWeatherAndForecast(lat, lon) {
  if (!lat || !lon) return null;
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto`;
  const data = await fetchWithRetry(url);
  if (!data?.current_weather) return null;
  const daily = data.daily || {};
  const day1Precipitation = Array.isArray(daily.precipitation_sum) ? daily.precipitation_sum[0] ?? 0 : 0;
  return {
    temperature: data.current_weather.temperature,
    windSpeed: data.current_weather.windspeed,
    humidity: 60, // approximate when not available
    rainfall: 0,
    day1Precipitation,
  };
}

function computeFarmHealthScore({ yieldScore, diseaseScore, weatherScore, resourceScore }) {
  const score =
    (yieldScore || 60) * 0.4 +
    (diseaseScore || 70) * 0.25 +
    (weatherScore || 70) * 0.2 +
    (resourceScore || 65) * 0.15;
  return Math.round(clamp(score, 0, 100));
}

router.get("/", authRequired, async (req, res) => {
  try {
    const docs = await Recommendation.find({ user: req.user.id })
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();
    res.json({ recommendations: docs });
  } catch (e) {
    console.error("Get recommendations error", e?.message || e);
    res.status(500).json({ message: "Failed to load recommendations" });
  }
});

router.post("/", authRequired, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return res.status(401).json({ message: "User not found" });

    const body = req.body || {};
    const { cropId } = body;

    let crop = null;
    if (cropId) {
      crop = await CurrentCrop.findOne({ _id: cropId, user: req.user.id });
    } else {
      crop = await CurrentCrop.findOne({ user: req.user.id, isCompleted: false }).sort({ createdAt: -1 });
    }

    if (!crop) {
      return res.status(400).json({ message: "No active crop found. Start cultivation first." });
    }

    const lat = crop.location?.lat ?? user.location?.lat;
    const lon = crop.location?.lon ?? user.location?.lon;
    const weather = await getWeatherAndForecast(lat, lon);

    // Scores
    let yieldScore = 65;
    let weatherScore = 70;
    let diseaseScore = 80;
    let resourceScore = 68;

    if (weather) {
      const t = weather.temperature;
      const precip = weather.day1Precipitation;
      if (t > 35 || t < 15) {
        weatherScore -= 15;
      }
      if (precip > 20) {
        weatherScore -= 10;
      }
      weatherScore = clamp(weatherScore, 30, 90);
    }

    const diseaseInfo = body.disease || {};
    if (diseaseInfo.severity) {
      if (diseaseInfo.severity === "High") diseaseScore = 40;
      else if (diseaseInfo.severity === "Medium") diseaseScore = 60;
      else diseaseScore = 85;
      if (typeof diseaseInfo.confidence === "number") {
        diseaseScore = clamp(diseaseScore - (diseaseInfo.confidence - 70) * 0.1, 20, 95);
      }
    }

    if (typeof body.resourceEfficiency === "number") {
      resourceScore = clamp(body.resourceEfficiency, 30, 95);
    }

    if (typeof body.expectedYieldScore === "number") {
      yieldScore = clamp(body.expectedYieldScore, 30, 95);
    }

    const farmHealthScore = computeFarmHealthScore({
      yieldScore,
      diseaseScore,
      weatherScore,
      resourceScore,
    });
    const farmHealthLevel = levelFromScore(farmHealthScore);

    // Textual recommendations
    const riskAlerts = [];
    let sowingAdvice =
      "Current season and weather look suitable for timely sowing. Prefer early morning or evening for field operations.";
    let fertilizerAdvice =
      "Follow recommended dose based on soil test. Split nitrogen into 2–3 applications and avoid heavy dose before heavy rain.";
    let irrigationAdvice =
      "Irrigate based on soil moisture and forecast. Avoid irrigation 24 hours before expected rainfall.";

    if (weather) {
      if (weather.day1Precipitation < 2) {
        irrigationAdvice =
          "Low rainfall predicted for the next day. Recommended irrigation within the next 24 hours, especially during flowering stage.";
        riskAlerts.push("Low soil moisture expected. Avoid crop stress by irrigating soon.");
      } else if (weather.day1Precipitation > 20) {
        riskAlerts.push("Heavy rain forecast. Delay irrigation and ensure drainage to prevent waterlogging.");
      }
    }

    if (diseaseInfo.severity === "High") {
      riskAlerts.push("Severe disease risk detected — prioritize scouting and treatment in the next 24–48 hours.");
    }

    const explanation = [
      `Farm Health Score combines yield potential (${Math.round(
        yieldScore,
      )}), disease status (${Math.round(diseaseScore)}), weather risk (${Math.round(
        weatherScore,
      )}) and resource efficiency (${Math.round(resourceScore)}).`,
      `Overall status: ${farmHealthLevel}.`,
    ].join(" ");

    const doc = await Recommendation.create({
      user: req.user.id,
      cropName: crop.cropName,
      fieldSize: crop.fieldSize,
      growthStage: crop.currentStage,
      soilType: body.soilType || "",
      locationName:
        crop.location?.name ||
        `${crop.location?.city || ""} ${crop.location?.state || ""}`.trim() ||
        user.location?.name ||
        `${user.location?.city || ""} ${user.location?.state || ""}`.trim(),
      weatherSnapshot: weather || {},
      disease: {
        name: diseaseInfo.name || "",
        severity: diseaseInfo.severity || "",
        confidence: diseaseInfo.confidence || 0,
      },
      farmHealthScore,
      farmHealthLevel,
      sowingAdvice,
      fertilizerAdvice,
      irrigationAdvice,
      riskAlerts,
      explanation,
    });

    res.json({ recommendation: doc });
  } catch (e) {
    console.error("Create recommendation error", e?.message || e);
    res.status(500).json({ message: "Failed to generate recommendation" });
  }
});

router.delete("/:id", authRequired, async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Recommendation.findOneAndDelete({ _id: id, user: req.user.id });
    if (!deleted) return res.status(404).json({ message: "Recommendation not found" });
    res.json({ ok: true });
  } catch (e) {
    console.error("Delete recommendation error", e?.message || e);
    res.status(500).json({ message: "Failed to delete recommendation" });
  }
});

export default router;

