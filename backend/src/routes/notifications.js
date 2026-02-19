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

    // Get weather forecast for alerts
    try {
      const forecastUrl = weatherApiKey
        ? `https://api.openweathermap.org/data/2.5/forecast?lat=${user.location.lat}&lon=${user.location.lon}&appid=${weatherApiKey}&units=metric`
        : `https://api.open-meteo.com/v1/forecast?latitude=${user.location.lat}&longitude=${user.location.lon}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&timezone=auto`;
      
      const forecastResp = await fetch(forecastUrl);
      if (forecastResp.ok) {
        const forecastData = await forecastResp.json();
        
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

    // Get current crop and water requirement + stage guidance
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

      // Growth stage suggestions and next-stage guidance
      const stageOrder = ["seeding", "germination", "vegetative", "flowering", "harvest"];
      const currentIndex = stageOrder.indexOf(currentCrop.currentStage || "seeding");
      const nextStage = stageOrder[Math.min(currentIndex + 1, stageOrder.length - 1)];

      let stageMessage = "";
      switch (currentCrop.currentStage) {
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
        type: "resource",
        title: `Next Stage: ${nextStage.charAt(0).toUpperCase() + nextStage.slice(1)}`,
        message: stageMessage,
        severity: currentCrop.currentStage === "flowering" ? "warning" : "info",
        time: new Date().toISOString(),
      });
    }

    res.json({ notifications });
  } catch (e) {
    console.error("Notifications error", e);
    res.status(500).json({ message: "Failed to get notifications" });
  }
});

export default router;
