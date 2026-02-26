import express from "express";
import { authRequired } from "../middleware/auth.js";
import CurrentCrop from "../models/CurrentCrop.js";
import User from "../models/User.js";
import Summary from "../models/Summary.js";
import fetch from "node-fetch";

const router = express.Router();

function pickCropLocation(crop, user) {
  const cropLoc = crop?.location;
  if (cropLoc?.lat && cropLoc?.lon) return cropLoc;
  return user?.location;
}

async function getActiveCrops(userId) {
  return await CurrentCrop.find({ user: userId, isCompleted: false })
    .sort({ createdAt: -1 })
    .limit(3)
    .populate("user", "username email location");
}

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
        console.error("CurrentCrop weather fetch failed after retries", err);
        return null;
      }
    }
  }
  return null;
}

// Get user's current crop(s)
router.get("/", authRequired, async (req, res) => {
  try {
    const crops = await getActiveCrops(req.user.id);
    const currentCrop = crops[0] || null;
    res.json({ currentCrops: crops, currentCrop });
  } catch (e) {
    console.error("Get current crop error", e);
    res.status(500).json({ message: "Failed to get current crop" });
  }
});

// Start new cultivation
router.post("/start", authRequired, async (req, res) => {
  try {
    const { cropName, fieldSize, startDate, expectedHarvestDate, landName, location } = req.body;
    
    if (!cropName || !fieldSize || !startDate) {
      return res.status(400).json({ message: "Crop name, field size, and start date are required" });
    }

    const activeCount = await CurrentCrop.countDocuments({ user: req.user.id, isCompleted: false });
    if (activeCount >= 3) {
      return res.status(400).json({ message: "You can manage up to 3 active crops at a time." });
    }

    const crop = await CurrentCrop.create({
      user: req.user.id,
      cropName,
      fieldSize: parseFloat(fieldSize),
      landName: landName || "",
      location: {
        name: location?.name || "",
        city: location?.city || "",
        state: location?.state || "",
        country: location?.country || "",
        lat: location?.lat ?? null,
        lon: location?.lon ?? null,
      },
      startDate: new Date(startDate),
      expectedHarvestDate: expectedHarvestDate ? new Date(expectedHarvestDate) : null,
      currentStage: "seeding",
    });

    // Update user's currentCrop reference to latest crop (for dashboard/profile)
    await User.findByIdAndUpdate(req.user.id, { currentCrop: crop._id });

    // Save summary entry for crops list
    try {
      const user = await User.findById(req.user.id);
      const cropLocationName =
        crop?.location?.name ||
        `${crop?.location?.city || ""} ${crop?.location?.state || ""}`.trim() ||
        user?.location?.name ||
        `${user?.location?.city || ""} ${user?.location?.state || ""}`.trim();

      await Summary.create({
        user: req.user.id,
        featureType: "Crops",
        title: `Current Crop - ${crop.cropName}`,
        content: `Crop: ${crop.cropName}\nField Size: ${crop.fieldSize} acres\nStart Date: ${crop.startDate.toLocaleDateString()}\nLocation: ${
          cropLocationName || "Not specified"
        }\nLand: ${crop.landName || "Not specified"}\nCurrent Stage: ${crop.currentStage}`,
        metadata: {
          cropId: crop._id.toString(),
          cropName: crop.cropName,
          fieldSize: crop.fieldSize,
          startDate: crop.startDate,
          expectedHarvestDate: crop.expectedHarvestDate,
          location: cropLocationName,
          landName: crop.landName,
        },
      });
    } catch (summaryErr) {
      console.error("Failed to create crop summary", summaryErr);
    }

    res.json({ currentCrop: crop });
  } catch (e) {
    console.error("Start crop error", e);
    res.status(500).json({ message: "Failed to start cultivation" });
  }
});

// Get today's guidance based on weather
router.get("/today", authRequired, async (req, res) => {
  try {
    const { cropId } = req.query;
    const crop = cropId
      ? await CurrentCrop.findOne({ _id: cropId, user: req.user.id, isCompleted: false })
      : await CurrentCrop.findOne({ user: req.user.id, isCompleted: false }).sort({ createdAt: -1 });
    if (!crop) {
      return res.status(404).json({ message: "No active crop found" });
    }

    const user = await User.findById(req.user.id);
    const loc = pickCropLocation(crop, user);
    if (!loc || !loc?.lat || !loc?.lon) {
      return res.status(400).json({ message: "Crop location not set" });
    }

    // Fetch weather from OpenWeatherMap (with retry & timeout)
    const weatherApiKey = process.env.OPENWEATHER_API_KEY || "";
    const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${loc.lat}&lon=${loc.lon}&appid=${weatherApiKey}&units=metric`;
    const weatherData = await fetchWithRetry(weatherUrl);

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
      cropId: crop._id.toString(),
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

async function updateStageHandler(req, res) {
  try {
    const { stage, cropId } = req.body;
    const validStages = ["seeding", "germination", "vegetative", "flowering", "harvest"];
    
    if (!validStages.includes(stage)) {
      return res.status(400).json({ message: "Invalid stage" });
    }

    const crop = cropId
      ? await CurrentCrop.findOne({ _id: cropId, user: req.user.id, isCompleted: false })
      : await CurrentCrop.findOne({ user: req.user.id, isCompleted: false }).sort({ createdAt: -1 });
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
}

// Update crop stage (supports PATCH and POST for compatibility)
router.patch("/stage", authRequired, updateStageHandler);
router.post("/stage", authRequired, updateStageHandler);

// Complete cultivation and calculate profit/loss
router.post("/complete", authRequired, async (req, res) => {
  try {
    const { finalYield, marketPrice, totalInvestment, cropId } = req.body;
    
    const crop = cropId
      ? await CurrentCrop.findOne({ _id: cropId, user: req.user.id, isCompleted: false })
      : await CurrentCrop.findOne({ user: req.user.id, isCompleted: false }).sort({ createdAt: -1 });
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

    // If the completed crop is the user's currentCrop, point to latest remaining active crop (or null)
    const remaining = await CurrentCrop.find({ user: req.user.id, isCompleted: false })
      .sort({ createdAt: -1 })
      .limit(1);
    const nextCropId = remaining[0]?._id || null;
    await User.findByIdAndUpdate(req.user.id, { currentCrop: nextCropId });

    // Update or create a single Revenue summary with Profit & Loss details
    try {
      const upsertKey = `revenue-${crop._id.toString()}`;
      const baseContent = `Crop: ${crop.cropName}\nField Size: ${crop.fieldSize} acres\nStart Date: ${crop.startDate.toLocaleDateString()}\nCurrent Stage: ${crop.currentStage}\n\nFinal Yield: ${
        crop.finalYield
      } quantities\nMarket Price: ₹${crop.marketPrice}/quantity\nTotal Revenue: ₹${crop.totalRevenue.toLocaleString()}\nTotal Investment: ₹${crop.totalInvestment.toLocaleString()}\n\nNet Profit/Loss: ₹${crop.profit.toLocaleString()}`;

      await Summary.findOneAndUpdate(
        { user: req.user.id, featureType: "Revenue", "metadata.upsertKey": upsertKey },
        {
          user: req.user.id,
          featureType: "Revenue",
          title: "Revenue",
          content: baseContent,
          metadata: {
            upsertKey,
            cropId: crop._id.toString(),
            cropName: crop.cropName,
            fieldSize: crop.fieldSize,
            finalYield: crop.finalYield,
            marketPrice: crop.marketPrice,
            totalRevenue: crop.totalRevenue,
            totalInvestment: crop.totalInvestment,
            profit: crop.profit,
            status: crop.profit > 0 ? "Profit" : crop.profit < 0 ? "Loss" : "Break-even",
            isCompleted: true,
          },
        },
        { upsert: true, new: true, setDefaultsOnInsert: true },
      );
    } catch (summaryErr) {
      console.error("Failed to update profit & loss summary", summaryErr);
    }

    res.json({ currentCrop: crop });
  } catch (e) {
    console.error("Complete crop error", e);
    res.status(500).json({ message: "Failed to complete cultivation" });
  }
});

export default router;
