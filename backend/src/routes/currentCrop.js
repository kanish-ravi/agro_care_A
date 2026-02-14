import express from "express";
import { authRequired } from "../middleware/auth.js";
import CurrentCrop from "../models/CurrentCrop.js";
import User from "../models/User.js";
import fetch from "node-fetch";

const router = express.Router();

// Get user's current crop
router.get("/", authRequired, async (req, res) => {
  try {
    const crop = await CurrentCrop.findOne({ user: req.user.id, isCompleted: false })
      .populate("user", "username email location");
    
    if (!crop) {
      return res.json({ currentCrop: null });
    }

    res.json({ currentCrop: crop });
  } catch (e) {
    console.error("Get current crop error", e);
    res.status(500).json({ message: "Failed to get current crop" });
  }
});

// Start new cultivation
router.post("/start", authRequired, async (req, res) => {
  try {
    const { cropName, fieldSize, startDate, expectedHarvestDate } = req.body;
    
    if (!cropName || !fieldSize || !startDate) {
      return res.status(400).json({ message: "Crop name, field size, and start date are required" });
    }

    // Check if user already has an active crop
    const existing = await CurrentCrop.findOne({ user: req.user.id, isCompleted: false });
    if (existing) {
      return res.status(400).json({ message: "You already have an active crop. Complete it first." });
    }

    const crop = await CurrentCrop.create({
      user: req.user.id,
      cropName,
      fieldSize: parseFloat(fieldSize),
      startDate: new Date(startDate),
      expectedHarvestDate: expectedHarvestDate ? new Date(expectedHarvestDate) : null,
      currentStage: "seeding",
    });

    // Update user's currentCrop reference
    await User.findByIdAndUpdate(req.user.id, { currentCrop: crop._id });

    res.json({ currentCrop: crop });
  } catch (e) {
    console.error("Start crop error", e);
    res.status(500).json({ message: "Failed to start cultivation" });
  }
});

// Get today's guidance based on weather
router.get("/today", authRequired, async (req, res) => {
  try {
    const crop = await CurrentCrop.findOne({ user: req.user.id, isCompleted: false });
    if (!crop) {
      return res.status(404).json({ message: "No active crop found" });
    }

    const user = await User.findById(req.user.id);
    if (!user || !user.location?.lat || !user.location?.lon) {
      return res.status(400).json({ message: "User location not set" });
    }

    // Fetch weather from OpenWeatherMap
    const weatherApiKey = process.env.OPENWEATHER_API_KEY || "";
    const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${user.location.lat}&lon=${user.location.lon}&appid=${weatherApiKey}&units=metric`;
    
    let weatherData = null;
    try {
      const weatherResp = await fetch(weatherUrl);
      if (weatherResp.ok) {
        weatherData = await weatherResp.json();
      }
    } catch (e) {
      console.error("Weather API error", e);
    }

    const temp = weatherData?.main?.temp || 25;
    const humidity = weatherData?.main?.humidity || 60;
    const rainfall = weatherData?.rain?.["1h"] || 0;
    const windSpeed = weatherData?.wind?.speed || 5;

    // Calculate water requirement based on weather and crop stage
    let waterRequired = 0;
    let recommendations = [];
    let pestControl = null;

    if (crop.currentStage === "seeding" || crop.currentStage === "germination") {
      waterRequired = Math.round((crop.fieldSize * 10) * (temp > 30 ? 1.2 : temp < 20 ? 0.8 : 1));
      recommendations.push("Keep soil moist but not waterlogged");
    } else if (crop.currentStage === "vegetative") {
      waterRequired = Math.round((crop.fieldSize * 20) * (temp > 30 ? 1.3 : temp < 20 ? 0.9 : 1));
      recommendations.push("Ensure adequate water for growth");
    } else if (crop.currentStage === "flowering") {
      waterRequired = Math.round((crop.fieldSize * 25) * (temp > 30 ? 1.4 : temp < 20 ? 0.85 : 1));
      recommendations.push("Critical stage - maintain consistent moisture");
    } else {
      waterRequired = Math.round((crop.fieldSize * 15) * (temp > 30 ? 1.1 : temp < 20 ? 0.9 : 1));
    }

    // Adjust for rainfall
    if (rainfall > 5) {
      waterRequired = Math.max(0, waterRequired - Math.round(rainfall * crop.fieldSize * 2));
      recommendations.push(`Rainfall detected (${rainfall.toFixed(1)}mm) - reduce irrigation`);
    }

    // Pest control suggestions
    if (humidity > 70 && temp > 25) {
      pestControl = "Neem Oil";
      recommendations.push("High humidity detected - check for fungal infections");
    } else if (temp > 30) {
      pestControl = "Garlic Spray";
      recommendations.push("Hot weather - watch for pest activity");
    }

    // Add daily log
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const logIndex = crop.dailyLogs.findIndex(
      (log) => new Date(log.date).toDateString() === today.toDateString()
    );

    const dailyLog = {
      date: today,
      weather: { temperature: temp, humidity, rainfall, windSpeed },
      waterUsed: 0,
      fertilizerApplied: "",
      pestControl: pestControl || "",
      notes: "",
    };

    if (logIndex >= 0) {
      crop.dailyLogs[logIndex] = dailyLog;
    } else {
      crop.dailyLogs.push(dailyLog);
    }

    await crop.save();

    res.json({
      weather: {
        temperature: temp,
        humidity,
        rainfall,
        windSpeed,
        condition: weatherData?.weather?.[0]?.main || "Clear",
      },
      waterRequired,
      recommendations,
      pestControl,
      currentStage: crop.currentStage,
      daysSinceStart: Math.floor((today - crop.startDate) / (1000 * 60 * 60 * 24)),
    });
  } catch (e) {
    console.error("Today guidance error", e);
    res.status(500).json({ message: "Failed to get today's guidance" });
  }
});

// Update crop stage
router.patch("/stage", authRequired, async (req, res) => {
  try {
    const { stage } = req.body;
    const validStages = ["seeding", "germination", "vegetative", "flowering", "harvest"];
    
    if (!validStages.includes(stage)) {
      return res.status(400).json({ message: "Invalid stage" });
    }

    const crop = await CurrentCrop.findOne({ user: req.user.id, isCompleted: false });
    if (!crop) {
      return res.status(404).json({ message: "No active crop found" });
    }

    crop.currentStage = stage;
    await crop.save();

    res.json({ currentCrop: crop });
  } catch (e) {
    console.error("Update stage error", e);
    res.status(500).json({ message: "Failed to update stage" });
  }
});

// Complete cultivation and calculate profit/loss
router.post("/complete", authRequired, async (req, res) => {
  try {
    const { finalYield, marketPrice, totalInvestment } = req.body;
    
    const crop = await CurrentCrop.findOne({ user: req.user.id, isCompleted: false });
    if (!crop) {
      return res.status(404).json({ message: "No active crop found" });
    }

    crop.finalYield = parseFloat(finalYield) || crop.finalYield;
    crop.marketPrice = parseFloat(marketPrice) || crop.marketPrice;
    crop.totalInvestment = parseFloat(totalInvestment) || crop.totalInvestment;
    crop.totalRevenue = crop.finalYield * crop.marketPrice;
    crop.profit = crop.totalRevenue - crop.totalInvestment;
    crop.isCompleted = true;
    crop.currentStage = "harvest";

    await crop.save();

    // Clear user's currentCrop reference
    await User.findByIdAndUpdate(req.user.id, { currentCrop: null });

    res.json({ currentCrop: crop });
  } catch (e) {
    console.error("Complete crop error", e);
    res.status(500).json({ message: "Failed to complete cultivation" });
  }
});

export default router;
