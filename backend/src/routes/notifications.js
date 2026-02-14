import express from "express";
import { authRequired } from "../middleware/auth.js";
import User from "../models/User.js";
import CurrentCrop from "../models/CurrentCrop.js";
import fetch from "node-fetch";

const router = express.Router();

router.get("/", authRequired, async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user || !user.location?.lat || !user.location?.lon) {
      return res.json({ notifications: [] });
    }

    const notifications = [];

    // Get weather data
    const weatherApiKey = process.env.OPENWEATHER_API_KEY || "";
    let weatherData = null;
    
    try {
      if (weatherApiKey) {
        const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${user.location.lat}&lon=${user.location.lon}&appid=${weatherApiKey}&units=metric`;
        const weatherResp = await fetch(weatherUrl);
        if (weatherResp.ok) {
          weatherData = await weatherResp.json();
        }
      } else {
        const weatherUrl = `https://api.open-meteo.com/v1/forecast?latitude=${user.location.lat}&longitude=${user.location.lon}&current_weather=true&hourly=precipitation`;
        const weatherResp = await fetch(weatherUrl);
        if (weatherResp.ok) {
          const data = await weatherResp.json();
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

    // Get current crop and water requirement
    const currentCrop = await CurrentCrop.findOne({ user: req.user.id, isCompleted: false });
    if (currentCrop) {
      const temp = weatherData?.main?.temp || 25;
      const fieldSize = currentCrop.fieldSize || 1;
      let waterRequired = Math.round(fieldSize * 20 * (temp > 30 ? 1.2 : 1));

      notifications.push({
        type: "resource",
        title: "Water Needed Today",
        message: `Your ${currentCrop.cropName} field (${fieldSize} acres) needs approximately ${waterRequired} liters of water today.`,
        severity: "info",
        time: new Date().toISOString(),
      });

      // Growth stage suggestions
      if (currentCrop.currentStage === "flowering") {
        notifications.push({
          type: "general",
          title: "Important Cultivation Suggestion",
          message: "Your crop is in the flowering stage. This is critical - maintain consistent moisture and watch for pests.",
          severity: "warning",
          time: new Date().toISOString(),
        });
      }
    }

    res.json({ notifications });
  } catch (e) {
    console.error("Notifications error", e);
    res.status(500).json({ message: "Failed to get notifications" });
  }
});

export default router;
