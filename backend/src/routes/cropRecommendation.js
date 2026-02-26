import express from "express";
import { authRequired } from "../middleware/auth.js";
import User from "../models/User.js";
import fetch from "node-fetch";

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
        console.error("CropRecommendation weather fetch failed after retries", err);
        return null;
      }
    }
  }
  return null;
}

// Get crop recommendations with proof links
router.post("/", authRequired, async (req, res) => {
  try {
    const { locationName, lat, lon, soilType, season } = req.body;
    const user = await User.findById(req.user.id);
    
    const userLat = lat || user?.location?.lat || 11.0168; // Default to Coimbatore
    const userLon = lon || user?.location?.lon || 76.9558;

    // Fetch weather for location-based recommendations
    const weatherApiKey = process.env.OPENWEATHER_API_KEY || "";
    let weatherData = null;
    
    try {
      if (weatherApiKey) {
        const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${userLat}&lon=${userLon}&appid=${weatherApiKey}&units=metric`;
        weatherData = await fetchWithRetry(weatherUrl);
      }
    } catch (e) {
      console.error("Weather fetch error", e);
    }

    const temp = weatherData?.main?.temp || 25;
    const rainfall = weatherData?.rain?.["1h"] || 0;

    // Crop recommendations based on location and weather
    const recommendations = [];

    // Rice - suitable for high rainfall areas
    if (rainfall > 100 || season === "monsoon") {
      recommendations.push({
        name: "Rice",
        score: 92,
        expectedYield: "4-5 tons/hectare",
        waterRequirement: "High (1200-1500mm)",
        growingPeriod: "90-120 days",
        profitEstimate: "₹40,000-50,000 per hectare",
        soilSuitability: "Clay, loamy",
        proofLinks: [
          "https://en.wikipedia.org/wiki/Rice",
          "https://www.fao.org/rice/en/",
          "https://www.icar.org.in/",
          "https://agricoop.gov.in/",
        ],
      });
    }

    // Wheat - suitable for cooler temperatures
    if (temp < 30 || season === "winter" || season === "rabi") {
      recommendations.push({
        name: "Wheat",
        score: 88,
        expectedYield: "3-4 tons/hectare",
        waterRequirement: "Moderate (400-600mm)",
        growingPeriod: "100-120 days",
        profitEstimate: "₹35,000-45,000 per hectare",
        soilSuitability: "Loamy, well-drained",
        proofLinks: [
          "https://en.wikipedia.org/wiki/Wheat",
          "https://www.fao.org/wheat/en/",
          "https://www.icar.org.in/",
          "https://agricoop.gov.in/",
        ],
      });
    }

    // Corn/Maize - versatile crop
    recommendations.push({
      name: "Corn (Maize)",
      score: 85,
      expectedYield: "5-7 tons/hectare",
      waterRequirement: "Moderate (500-800mm)",
      growingPeriod: "80-100 days",
      profitEstimate: "₹30,000-40,000 per hectare",
      soilSuitability: "Well-drained, fertile",
      proofLinks: [
        "https://en.wikipedia.org/wiki/Maize",
        "https://www.fao.org/maize/en/",
        "https://www.icar.org.in/",
        "https://agricoop.gov.in/",
      ],
    });

    // Cotton - suitable for warmer regions
    if (temp > 25) {
      recommendations.push({
        name: "Cotton",
        score: 80,
        expectedYield: "400-600 kg/hectare (lint)",
        waterRequirement: "Moderate-High (600-1000mm)",
        growingPeriod: "150-180 days",
        profitEstimate: "₹50,000-70,000 per hectare",
        soilSuitability: "Black soil, well-drained",
        proofLinks: [
          "https://en.wikipedia.org/wiki/Cotton",
          "https://www.fao.org/cotton/en/",
          "https://www.icar.org.in/",
          "https://agricoop.gov.in/",
        ],
      });
    }

    // Sugarcane - high water requirement
    if (rainfall > 80 || season === "monsoon") {
      recommendations.push({
        name: "Sugarcane",
        score: 75,
        expectedYield: "70-100 tons/hectare",
        waterRequirement: "High (1500-2000mm)",
        growingPeriod: "10-12 months",
        profitEstimate: "₹60,000-80,000 per hectare",
        soilSuitability: "Deep, well-drained",
        proofLinks: [
          "https://en.wikipedia.org/wiki/Sugarcane",
          "https://www.fao.org/sugarcane/en/",
          "https://www.icar.org.in/",
          "https://agricoop.gov.in/",
        ],
      });
    }

    // Sort by score
    recommendations.sort((a, b) => b.score - a.score);

    res.json({ recommendations, location: { name: locationName, lat: userLat, lon: userLon } });
  } catch (e) {
    console.error("Crop recommendation error", e);
    res.status(500).json({ message: "Failed to get crop recommendations" });
  }
});

export default router;
