import express from "express";
import { authRequired } from "../middleware/auth.js";
import User from "../models/User.js";
import CurrentCrop from "../models/CurrentCrop.js";
import InputItem from "../models/InputItem.js";
import fetch from "node-fetch";
import crypto from "crypto";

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
        console.error("Notifications weather fetch failed after retries", err);
        return null;
      }
    }
  }
  return null;
}

function notificationId(input) {
  return crypto.createHash("sha1").update(input).digest("hex");
}

function withId(n) {
  const base = `${n.type}|${n.title}|${n.message}`;
  return { ...n, id: notificationId(base) };
}

router.post("/:id/dismiss", authRequired, async (req, res) => {
  try {
    const id = req.params.id;
    await User.findByIdAndUpdate(
      req.user.id,
      { $addToSet: { dismissedNotificationIds: id } },
      { new: true },
    );
    res.json({ success: true, id });
  } catch (e) {
    console.error("Dismiss notification error", e);
    res.status(500).json({ message: "Failed to dismiss notification" });
  }
});

router.post("/:id/read", authRequired, async (req, res) => {
  try {
    const id = req.params.id;
    await User.findByIdAndUpdate(
      req.user.id,
      { $addToSet: { readNotificationIds: id } },
      { new: true },
    );
    res.json({ success: true, id });
  } catch (e) {
    console.error("Mark notification read error", e);
    res.status(500).json({ message: "Failed to mark notification as read" });
  }
});

router.get("/", authRequired, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || !user.location?.lat || !user.location?.lon) {
      return res.json({ notifications: [], unreadCount: 0 });
    }

    const notifications = [];
    const todayKey = new Date().toISOString().slice(0, 10);

    // Get weather data
    const weatherApiKey = process.env.OPENWEATHER_API_KEY || "";
    let weatherData = null;
    
    try {
      if (weatherApiKey) {
        const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${user.location.lat}&lon=${user.location.lon}&appid=${weatherApiKey}&units=metric`;
        weatherData = await fetchWithRetry(weatherUrl);
      } else {
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${user.location.lat}&longitude=${user.location.lon}&current_weather=true&hourly=precipitation`;
        const data = await fetchWithRetry(weatherUrl);
        if (data) {
          weatherData = {
            main: { temp: data.current_weather.temperature },
            weather: [{ main: "Clear" }],
            rain: { "1h": data.hourly?.precipitation?.[0] || 0 },
          };
        }
      }
    } catch (e) {
      console.error("Weather fetch error", e);
    }

    if (weatherData) {
      const temp = weatherData.main?.temp || 25;
      const condition = weatherData.weather?.[0]?.main || "Clear";
      const rainfall = weatherData.rain?.["1h"] || weatherData.precipitation || 0;

      // Current weather notification
      notifications.push({
        type: "weather",
        title: "Current Weather",
        message: `Temperature: ${temp.toFixed(1)}°C, Condition: ${condition}`,
        severity: "info",
        time: new Date().toISOString(),
      });

      // Rain alert
      if (rainfall > 5) {
        notifications.push({
          type: "weather",
          title: "Rain Alert",
          message: `Rainfall expected (${rainfall.toFixed(1)}mm). Prepare drainage measures.`,
          severity: "warning",
          time: new Date().toISOString(),
        });
      }
    }

    // Get weather forecast for alerts
    try {
      const forecastUrl = weatherApiKey
        ? `https://api.openweathermap.org/data/2.5/forecast?lat=${user.location.lat}&lon=${user.location.lon}&appid=${weatherApiKey}&units=metric`
        : `https://api.open-meteo.com/v1/forecast?latitude=${user.location.lat}&longitude=${user.location.lon}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto`;
      
      const forecastData = await fetchWithRetry(forecastUrl);
      if (forecastData) {
        
        // Check tomorrow's weather for alerts
        let tomorrowPrecipitation = 0;
        let tomorrowMaxTemp = 25;
        
        if (weatherApiKey && forecastData.list) {
          // OpenWeatherMap format
          const tomorrow = forecastData.list.find(item => {
            const itemDate = new Date(item.dt * 1000);
            const tomorrowDate = new Date();
            tomorrowDate.setDate(tomorrowDate.getDate() + 1);
            return itemDate.toDateString() === tomorrowDate.toDateString();
          });
          if (tomorrow) {
            tomorrowPrecipitation = tomorrow.rain?.["3h"] || 0;
            tomorrowMaxTemp = tomorrow.main.temp_max;
          }
        } else if (forecastData.daily) {
          // Open-Meteo format
          tomorrowPrecipitation = forecastData.daily.precipitation_sum?.[1] || 0;
          tomorrowMaxTemp = forecastData.daily.temperature_2m_max?.[1] || 25;
        }
        
        // Weather forecast alerts
        if (tomorrowPrecipitation > 10) {
          notifications.push({
            type: "weather",
            title: "Weather Forecast Alert",
            message: `Heavy rainfall expected tomorrow (${tomorrowPrecipitation.toFixed(1)}mm). Plan irrigation and drainage accordingly.`,
            severity: "warning",
            time: new Date().toISOString(),
          });
        }
        
        if (tomorrowMaxTemp > 35) {
          notifications.push({
            type: "weather",
            title: "High Temperature Alert",
            message: `High temperature expected tomorrow (${tomorrowMaxTemp.toFixed(1)}°C). Ensure adequate irrigation and shade if needed.`,
            severity: "warning",
            time: new Date().toISOString(),
          });
        }
      }
    } catch (e) {
      console.error("Forecast fetch error", e);
    }

    // Get active crops (up to 3) and generate crop-specific alerts
    const activeCrops = await CurrentCrop.find({ user: req.user.id, isCompleted: false })
      .sort({ createdAt: -1 })
      .limit(3);

    const mockMarketPrices = {
      Wheat: 2450,
      Rice: 3200,
      Corn: 1850,
      Cotton: 6500,
      Sugarcane: 350,
      Soybean: 4800,
    };

    const stageOrder = ["seeding", "germination", "vegetative", "flowering", "harvest"];

    for (const crop of activeCrops) {
      const temp = weatherData?.main?.temp || 25;
      const fieldSize = crop.fieldSize || 1;
      const waterRequired = Math.round(fieldSize * 20 * (temp > 30 ? 1.2 : 1));

      notifications.push({
        cropId: crop._id.toString(),
        cropName: crop.cropName,
        type: "resource",
        title: `${crop.cropName}: Water Needed Today`,
        message: `Your ${crop.cropName} field (${fieldSize} acres) needs approximately ${waterRequired} liters of water today.`,
        severity: "info",
        time: new Date().toISOString(),
      });

      const todayPrice = mockMarketPrices[crop.cropName];
      if (todayPrice) {
        notifications.push({
          cropId: crop._id.toString(),
          cropName: crop.cropName,
          type: "market",
          title: `${crop.cropName}: Market Price Update`,
          message: `Approximate market price for ${crop.cropName} today is ₹${todayPrice.toLocaleString()} per quantity.`,
          severity: "info",
          time: new Date().toISOString(),
        });
      }

      const currentIndex = stageOrder.indexOf(crop.currentStage || "seeding");
      const nextStage = stageOrder[Math.min(currentIndex + 1, stageOrder.length - 1)];

      let stageMessage = "";
      switch (crop.currentStage) {
        case "seeding":
          stageMessage =
            "You are in the Seeding stage. In the next few days, check for Germination and update the stage when seedlings emerge.";
          break;
        case "germination":
          stageMessage =
            "Seeds have germinated. As plants grow, move to the Vegetative stage when there is strong leaf growth.";
          break;
        case "vegetative":
          stageMessage =
            "Plants are in the Vegetative stage. Monitor for flower buds and switch to the Flowering stage when they appear.";
          break;
        case "flowering":
          stageMessage =
            "Your crop is in the Flowering stage. Maintain consistent moisture and plan for Harvest when grains/fruits mature.";
          break;
        case "harvest":
          stageMessage =
            "Harvest stage reached. Record your final yield and complete cultivation to view Profit & Loss analysis.";
          break;
        default:
          stageMessage =
            "Track your crop lifecycle and update the stage as the crop grows for better guidance.";
      }

      notifications.push({
        cropId: crop._id.toString(),
        cropName: crop.cropName,
        type: "resource",
        title: `${crop.cropName}: Next Stage ${nextStage.charAt(0).toUpperCase() + nextStage.slice(1)}`,
        message: stageMessage,
        severity: crop.currentStage === "flowering" ? "warning" : "info",
        time: new Date().toISOString(),
      });

      // Harvest reminders (7 days and 3 days before expected harvest)
      if (crop.expectedHarvestDate) {
        const today = new Date();
        const harvest = new Date(crop.expectedHarvestDate);
        const diffMs = harvest.setHours(0, 0, 0, 0) - today.setHours(0, 0, 0, 0);
        const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));
        if (diffDays === 7 || diffDays === 3) {
          notifications.push({
            cropId: crop._id.toString(),
            cropName: crop.cropName,
            type: "resource",
            title: `${crop.cropName}: Harvest Reminder`,
            message: `Harvest for ${crop.cropName} is in ${diffDays} days. Prepare labor, equipment, and storage.`,
            severity: "warning",
            time: new Date().toISOString(),
          });
        }
      }
    }

    // Agro inputs purchase alerts (daily)
    try {
      const notPurchased = await InputItem.find({ user: req.user.id, purchased: false }).limit(200).lean();
      for (const it of notPurchased) {
        const dueDate = it.dueDate ? new Date(it.dueDate) : null;
        const dueText = dueDate ? ` Needed on ${dueDate.toLocaleDateString()}.` : "";
        notifications.push({
          type: "purchase",
          title: `Purchase Pending: ${it.name}`,
          message: `${it.name} is not purchased yet.${dueText} (Daily reminder: ${todayKey})`,
          severity: dueDate && dueDate <= new Date() ? "warning" : "info",
          time: new Date().toISOString(),
        });
      }
    } catch (e) {
      console.error("Inputs notification error", e);
    }

    const notificationsWithIds = notifications.map(withId);
    const readSet = new Set(user.readNotificationIds || []);
    const dismissedSet = new Set(user.dismissedNotificationIds || []);

    const visible = notificationsWithIds.filter((n) => !dismissedSet.has(n.id));
    const notificationsWithRead = visible.map((n) => ({ ...n, read: readSet.has(n.id) }));
    const unreadCount = notificationsWithRead.filter((n) => !n.read).length;

    res.json({ notifications: notificationsWithRead, unreadCount });
  } catch (e) {
    console.error("Notifications error", e);
    res.status(500).json({ message: "Failed to get notifications" });
  }
});

export default router;
