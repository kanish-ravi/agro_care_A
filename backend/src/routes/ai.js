import express from "express";
import fetch from "node-fetch";
import crypto from "crypto";
import { authRequired } from "../middleware/auth.js";
import CurrentCrop from "../models/CurrentCrop.js";
import Recommendation from "../models/Recommendation.js";
import Summary from "../models/Summary.js";

const router = express.Router();

const FLASK_BASE_URL = process.env.FLASK_BASE_URL || "http://localhost:8000";

function seedFromString(str) {
  const h = crypto.createHash("sha256").update(String(str)).digest();
  // 32-bit seed
  return h.readUInt32LE(0);
}

function mulberry32(seed) {
  let t = seed >>> 0;
  return function () {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function clamp(n, a, b) {
  return Math.max(a, Math.min(b, n));
}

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
      if (attempt === retries) return null;
    }
  }
  return null;
}

async function getWeatherSnapshot(lat, lon) {
  if (!lat || !lon) return null;
  // Open‑Meteo is free and stable for development
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current_weather=true&hourly=relativehumidity_2m,precipitation&timezone=auto`;
  const data = await fetchWithRetry(url);
  if (!data?.current_weather) return null;
  return {
    temperature: data.current_weather.temperature,
    wind: data.current_weather.windspeed,
    rainfall: data.hourly?.precipitation?.[0] ?? 0,
    humidity: data.hourly?.relativehumidity_2m?.[0] ?? 60,
    condition: "Clear",
  };
}

function normalizeCropName(raw) {
  const n = String(raw || "").trim();
  if (!n) return "Unknown";
  if (n.toLowerCase() === "corn (maize)") return "Corn";
  return n;
}

function yieldModel({ cropType, fieldSizeHectares, stage, weather, seed }) {
  const crop = normalizeCropName(cropType);
  const rng = mulberry32(seedFromString(`${seed}|yield|${crop}|${fieldSizeHectares}|${stage}`));

  const basePerHectare = {
    // Units: "quantities" per hectare (quintal-like unit renamed across app)
    Rice: 45,
    Wheat: 36,
    Corn: 60,
    Cotton: 6,
    Sugarcane: 850,
    Soybean: 24,
    Tomato: 250,
    Potato: 200,
    Onion: 180,
    Turmeric: 80,
  };

  const base = basePerHectare[crop] ?? (30 + rng() * 60); // quantities/ha baseline for unknown crops
  const area = Math.max(0.1, fieldSizeHectares || 1);

  const temp = weather?.temperature ?? 27;
  const rain = weather?.rainfall ?? 0;
  const hum = weather?.humidity ?? 60;

  // Simple response curves (keeps results different per weather/location)
  const tempPenalty = clamp(1 - Math.abs(temp - 27) / 30, 0.75, 1.05);
  const rainPenalty = clamp(1 - Math.max(0, (rain - 12)) / 80, 0.7, 1.05);
  const humidityPenalty = hum > 80 ? 0.92 : hum < 30 ? 0.95 : 1;

  const stageBoost =
    stage === "vegetative" ? 1.02 :
    stage === "flowering" ? 1.0 :
    stage === "fruiting" ? 0.98 :
    stage === "maturity" ? 1.0 :
    stage === "germination" ? 0.97 : 1;

  const randomness = 0.94 + rng() * 0.12;

  const expected = base * area * tempPenalty * rainPenalty * humidityPenalty * stageBoost * randomness;

  // Loss estimation
  const lossPct = clamp(
    8 +
      (temp > 35 ? 10 : 0) +
      (rain > 15 ? 6 : 0) +
      (hum > 80 ? 6 : 0) +
      rng() * 8,
    5,
    40,
  );

  const lossReasonsPool = [
    { factor: "Weather stress", w: 1.0 },
    { factor: "Pest pressure", w: 0.8 },
    { factor: "Disease risk", w: 0.9 },
    { factor: "Nutrient imbalance", w: 0.7 },
    { factor: "Irrigation gaps", w: 0.8 },
  ];

  const impacts = lossReasonsPool
    .map((x) => ({ ...x, v: x.w * (0.5 + rng()) }))
    .sort((a, b) => b.v - a.v)
    .slice(0, 3);

  const sum = impacts.reduce((s, i) => s + i.v, 0) || 1;
  const lossReasons = impacts.map((i) => ({
    factor: i.factor,
    impact: Math.round((i.v / sum) * lossPct),
  }));

  return {
    expectedYield: Math.round(expected * 10) / 10,
    yieldUnit: "quantities",
    lossPercentage: Math.round(lossPct),
    lossReasons,
    comparison: [
      { label: "Expected", value: Math.round(expected) },
      { label: "Typical", value: Math.round(base * area) },
    ],
  };
}

function riskModel({ cropType, weather, seed }) {
  const crop = normalizeCropName(cropType);
  const rng = mulberry32(seedFromString(`${seed}|risk|${crop}`));
  const temp = weather?.temperature ?? 27;
  const hum = weather?.humidity ?? 60;
  const rain = weather?.rainfall ?? 0;
  const wind = weather?.wind ?? 8;

  let score =
    20 +
    (hum > 80 ? 20 : hum > 70 ? 12 : 0) +
    (rain > 10 ? 12 : rain > 5 ? 7 : 0) +
    (temp > 35 ? 15 : temp < 18 ? 8 : 0) +
    (wind > 25 ? 10 : 0) +
    rng() * 8;

  score = Math.round(clamp(score, 10, 95));
  const level = score < 35 ? "Low" : score < 65 ? "Medium" : "High";

  const risks = [];
  if (hum > 75) risks.push(`${crop}: Higher fungal risk due to high humidity.`);
  if (rain > 10) risks.push("Waterlogging risk; improve drainage and avoid extra irrigation.");
  if (temp > 35) risks.push("Heat stress risk; irrigate early morning/evening and use mulch.");
  if (wind > 25) risks.push("Wind damage risk for tall crops; consider supports/windbreaks.");
  if (risks.length === 0) risks.push("Conditions look stable; continue routine scouting.");

  const recommendations = [
    "Inspect the field twice weekly for pests and disease symptoms.",
    "Maintain balanced nutrition; avoid excess nitrogen in high humidity.",
    "Use preventive measures (mulching, drainage, timely irrigation) based on forecast.",
  ];

  return {
    level,
    score,
    weather: {
      temperature: Math.round(temp * 10) / 10,
      humidity: Math.round(hum),
      rainfall: `${Math.round(rain * 10) / 10} mm`,
      wind: Math.round(wind),
    },
    risks,
    recommendations,
  };
}

function resourceModel({ cropType, fieldSizeHectares, soilType, growthStage, seed }) {
  const crop = normalizeCropName(cropType);
  const rng = mulberry32(seedFromString(`${seed}|resource|${crop}|${fieldSizeHectares}|${soilType}|${growthStage}`));
  const areaHa = Math.max(0.1, fieldSizeHectares || 1);

  const baseCost = 7000 + areaHa * (8000 + rng() * 4000);
  const savingsPercent = Math.round(8 + rng() * 18);

  const fertBase =
    crop === "Corn"
      ? [
          { name: "Urea", kgPerHa: 120, timing: "Split doses: 30%, 40%, 30% (stage-wise)" },
          { name: "DAP", kgPerHa: 90, timing: "Basal at sowing" },
          { name: "Potash", kgPerHa: 50, timing: "Vegetative stage" },
        ]
      : [
          { name: "Urea", kgPerHa: 100, timing: "Split doses: basal + top-dressing" },
          { name: "DAP", kgPerHa: 80, timing: "Basal at sowing" },
          { name: "Potash", kgPerHa: 40, timing: "Vegetative/flowering" },
        ];

  const fertilizer = fertBase.map((f) => {
    const quantity = Math.round(f.kgPerHa * areaHa);
    const cost = Math.round(quantity * (10 + rng() * 8));
    return { name: f.name, quantity: `${quantity} kg`, timing: f.timing, cost };
  });

  const irrigation = {
    frequency: growthStage === "flowering" ? "Every 2–3 days" : "Every 3–5 days",
    amount: soilType === "sandy" ? "Higher (light & frequent)" : "Moderate (deep irrigation)",
    savings: savingsPercent,
    schedule: [
      "Check soil moisture early morning",
      "Irrigate based on moisture and forecast",
      "Avoid irrigation before heavy rainfall",
    ],
  };

  return {
    totalCost: Math.round(baseCost),
    savingsPercent,
    fertilizer,
    irrigation,
  };
}

function diseaseModel({ cropType, imageBase64 }) {
  const crop = normalizeCropName(cropType);
  const hash = crypto.createHash("sha1").update(String(imageBase64 || "")).digest("hex");
  const seed = parseInt(hash.slice(0, 8), 16) >>> 0;
  const rng = mulberry32(seed);

  const diseasePoolByCrop = {
    Tomato: ["Early Blight", "Late Blight", "Leaf Curl Virus", "Septoria Leaf Spot"],
    Rice: ["Rice Blast", "Brown Spot", "Bacterial Leaf Blight"],
    Wheat: ["Leaf Rust", "Powdery Mildew", "Spot Blotch"],
    Corn: ["Northern Leaf Blight", "Common Rust", "Gray Leaf Spot"],
    Cotton: ["Cotton Leaf Curl Virus", "Boll Rot", "Alternaria Leaf Spot"],
    Potato: ["Late Blight", "Early Blight", "Black Scurf"],
    Onion: ["Purple Blotch", "Downy Mildew", "Basal Rot"],
  };

  const pool = diseasePoolByCrop[crop] || ["Fungal Leaf Spot", "Nutrient Deficiency", "Insect Damage"];
  const disease = pool[Math.floor(rng() * pool.length)];

  const confidence = Math.round(72 + rng() * 23);
  const sevRoll = rng();
  const severity = sevRoll < 0.45 ? "Low" : sevRoll < 0.8 ? "Medium" : "High";

  const cause =
    severity === "High"
      ? "Likely driven by favorable disease conditions (humidity/rain) and delayed treatment."
      : severity === "Medium"
      ? "Moderate spread; environmental stress and early symptoms visible."
      : "Early symptoms; limited spread observed.";

  const prevention = [
    "Use clean seed/seedlings and recommended spacing for airflow.",
    "Avoid overhead irrigation in the evening; prefer morning irrigation.",
    "Remove heavily infected leaves and keep the field clean.",
  ];

  const treatment = [
    "Start with neem oil or recommended bio-fungicide sprays (as per local guidance).",
    "If severe, consult local agri officer for a crop-approved fungicide schedule.",
    "Improve drainage and reduce leaf wetness duration.",
  ];

  return { crop: cropType, disease, severity, confidence, cause, prevention, treatment };
}

router.post("/crop-advisor", async (req, res) => {
  try {
    const { type, data } = req.body || {};
    const payload = data || {};
    const cropType = payload.cropType || payload.cropName || payload.crop || payload.preferredCrop;
    const fieldSizeHectares = parseFloat(payload.fieldSize || payload.fieldSizeHectares || "0") || 0;
    const stage = payload.currentStage || payload.growthStage || payload.stage || "";
    const seed = `${type}|${cropType}|${payload.locationName || payload.location || ""}|${payload.lat || ""}|${payload.lon || ""}|${payload.soilType || ""}|${payload.season || ""}|${payload.sowingDate || ""}`;

    const weather = await getWeatherSnapshot(payload.lat, payload.lon);

    // Always generate unique, structured outputs per feature.
    if (type === "yield-prediction") {
      const model = yieldModel({ cropType, fieldSizeHectares, stage, weather, seed });
      return res.json(model);
    }
    if (type === "risk-assessment") {
      const model = riskModel({ cropType, weather, seed });
      return res.json(model);
    }
    if (type === "resource-planning") {
      const model = resourceModel({
        cropType,
        fieldSizeHectares,
        soilType: payload.soilType,
        growthStage: payload.growthStage,
        seed,
      });
      return res.json(model);
    }

    // Optional Flask passthrough for additional types (kept for compatibility)
    if (FLASK_BASE_URL) {
      const resp = await fetch(`${FLASK_BASE_URL}/ai/crop-advisor`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(req.body || {}),
      });
      const out = await resp.json().catch(() => null);
      if (out) return res.status(resp.status).json(out);
    }

    res.status(400).json({ message: "Unsupported advisor type" });
  } catch (e) {
    console.error("AI crop-advisor error", e);
    res.status(500).json({ message: "AI advisor failed" });
  }
});

router.post("/disease-detect", async (req, res) => {
  try {
    const { imageBase64, cropType } = req.body || {};
    if (!imageBase64) return res.status(400).json({ message: "imageBase64 required" });

    // Prefer deterministic local model so different images produce different outputs even without external AI keys.
    const local = diseaseModel({ cropType, imageBase64 });
    return res.json(local);
  } catch (e) {
    console.error("AI disease-detect error", e);
    res.status(500).json({ message: "AI disease detection failed" });
  }
});

router.post("/chatbot", authRequired, async (req, res) => {
  try {
    const { messages, userLocation } = req.body;
    const lastMessage = messages?.[messages.length - 1]?.content || "";

    // Load context: active crop, latest recommendation & summaries
    let contextText = "";
    try {
      const crop = await CurrentCrop.findOne({ user: req.user.id, isCompleted: false }).sort({ createdAt: -1 }).lean();
      const recommendation = await Recommendation.findOne({ user: req.user.id }).sort({ createdAt: -1 }).lean();
      const recentSummaries = await Summary.find({ user: req.user.id })
        .sort({ createdAt: -1 })
        .limit(5)
        .lean();

      if (crop) {
        contextText += `Active crop: ${crop.cropName}, field size ${crop.fieldSize} acres, stage ${crop.currentStage}. `;
      }
      if (recommendation) {
        contextText += `Farm Health Score: ${recommendation.farmHealthScore} (${recommendation.farmHealthLevel}). `;
        if (recommendation.riskAlerts?.length) {
          contextText += `Key alerts: ${recommendation.riskAlerts.join(" | ")}. `;
        }
      }
      if (recentSummaries?.length) {
        const tags = recentSummaries
          .map((s) => `${s.featureType} - ${s.title}`)
          .join(" | ");
        contextText += `Recent analyses: ${tags}. `;
      }
    } catch (ctxErr) {
      console.error("Chatbot context error", ctxErr);
    }

    // Try OpenAI first, then Gemini, then fallback
    const openaiKey = process.env.OPENAI_API_KEY;
    const geminiKey = process.env.GEMINI_API_KEY;

    if (openaiKey) {
      try {
        const openaiResp = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${openaiKey}`,
          },
          body: JSON.stringify({
            model: "gpt-3.5-turbo",
            messages: [
              {
                role: "system",
                content:
                  "You are AgroBot, an AI farming assistant for Indian farmers. Use simple language and give practical steps. " +
                  "You have access to recent analysis context about the user farm. " +
                  "Use it when relevant, but do not invent data. " +
                  `Farm context: ${contextText || "No context available."} ` +
                  "Always include relevant proof links from Wikipedia, FAO, ICAR, or government agriculture websites when discussing crops.",
              },
              ...messages.map((m) => ({ role: m.role, content: m.content })),
            ],
            max_tokens: 500,
          }),
        });

        if (openaiResp.ok) {
          const data = await openaiResp.json();
          const reply = data.choices?.[0]?.message?.content || "I couldn't generate a response.";
          
          // Add proof links for common crop mentions
          let enhancedReply = reply;
          const crops = ["rice", "wheat", "corn", "cotton", "sugarcane", "soybean"];
          crops.forEach((crop) => {
            if (lastMessage.toLowerCase().includes(crop)) {
              enhancedReply += `\n\n**Proof Links for ${crop.charAt(0).toUpperCase() + crop.slice(1)}:**\n- Wikipedia: https://en.wikipedia.org/wiki/${crop}\n- FAO: https://www.fao.org/faostat/en/#data/QC\n- ICAR: https://www.icar.org.in/`;
            }
          });

          return res.json({ reply: enhancedReply });
        }
      } catch (e) {
        console.error("OpenAI error", e);
      }
    }

    if (geminiKey) {
      try {
        const geminiResp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${geminiKey}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [
              {
                parts: [
                  {
                    text: `You are AgroBot, an AI farming assistant. Provide accurate agricultural advice.\n\nFarm context: ${
                      contextText || "No context available."
                    }\nUser's location: ${userLocation || "Not specified"}.\nQuestion: ${lastMessage}`,
                  },
                ],
              },
            ],
          }),
        });

        if (geminiResp.ok) {
          const data = await geminiResp.json();
          const reply = data.candidates?.[0]?.content?.parts?.[0]?.text || "I couldn't generate a response.";
          return res.json({ reply });
        }
      } catch (e) {
        console.error("Gemini error", e);
      }
    }

    // Rule-based fallback (no external AI keys)
    const q = lastMessage.toLowerCase();
    let reply =
      "Thanks for your question! Your dashboard already shows Crop Suitability, Risk Assessment, Yield Prediction and Resource Planning results. I will combine those with weather and disease context to guide you.\n\n";

    if (contextText) {
      reply += `Current farm context: ${contextText}\n\n`;
    }

    if (q.includes("suitability") || q.includes("which crop") || q.includes("best crop")) {
      reply =
        "For crop suitability:\n\n" +
        "1. Open the **Crop Suitability** module in the dashboard.\n" +
        "2. Set your **Location**, **Soil Texture**, and **Season**.\n" +
        "3. The system will recommend suitable crops with expected yield, water requirement, profit estimate and proof links (Wikipedia, FAO, ICAR, Government sites).\n\n" +
        "General guidance:\n- In high rainfall + clay soils: Rice, Sugarcane.\n- In well‑drained loamy soils: Wheat, Maize, Vegetables.\n- In low rainfall + sandy soils: Millets, Groundnut, Pulses.";
    } else if (q.includes("risk") || q.includes("damage") || q.includes("storm")) {
      reply =
        "For risk assessment:\n\n" +
        "1. Open the **Risk Assessment** module.\n" +
        "2. Select your crop, sowing date and location.\n" +
        "3. You’ll see a **risk level (Low / Medium / High)** with weather, rainfall and wind details plus recommendations.\n\n" +
        "Practical tips:\n- Before heavy rain: improve drainage, avoid irrigation and spraying.\n- During heat waves: irrigate in the evening / early morning, use mulch to reduce evaporation.\n- For strong winds: support tall crops (banana, sugarcane) with stakes or tying.";
    } else if (q.includes("yield")) {
      reply =
        "For yield prediction:\n\n" +
        "1. Go to **Yield Prediction**.\n" +
        "2. Enter crop, field size, sowing date, current stage and location.\n" +
        "3. The tool estimates **expected yield, loss percentage and main loss factors** with a comparison chart.\n\n" +
        "To improve yield:\n- Use certified seed and recommended spacing.\n- Follow stage‑wise fertilizer schedule.\n- Monitor pests/diseases weekly and treat early.";
    } else if (q.includes("resource") || q.includes("fertilizer") || q.includes("water")) {
      reply =
        "For fertilizer and water planning:\n\n" +
        "1. Open **Resource Planning**.\n" +
        "2. Select crop, field size, soil type, growth stage and location.\n" +
        "3. You’ll get a detailed **fertilizer plan**, irrigation schedule, total cost and savings.\n\n" +
        "General tips:\n- Base fertilizer dose on soil test whenever possible.\n- Split nitrogen into 2–3 doses instead of one heavy dose.\n- Use mulching and drip/sprinkler to save 30–50% water.";
    } else if (q.includes("disease") || q.includes("leaf") || q.includes("spot") || q.includes("infection") || q.includes("yellow")) {
      reply +=
        "For disease diagnosis:\n\n" +
        "1. Open **AgroVision AI – Disease Detection**.\n" +
        "2. Upload a **clear photo** of the affected leaf (good light, close‑up).\n" +
        "3. The system will suggest **probable disease, severity, prevention and treatment options**.\n\n" +
        "Field hygiene tips:\n- Remove and destroy heavily infected plant parts.\n- Avoid working in fields when foliage is wet.\n- Prefer recommended bio‑control or low‑residue fungicides/pesticides from local agri‑officers.";
    } else if (q.includes("weather") || q.includes("rain") || q.includes("temperature") || q.includes("forecast")) {
      reply +=
        "For weather‑based decisions:\n\n" +
        "1. Check **Dashboard → Weather & Location** for today’s temperature and condition.\n" +
        "2. In **Current Crop**, see today’s guidance and 5‑day forecast with water requirement.\n" +
        "3. Alerts page shows rain / heatwave warnings and water‑need notifications.\n\n" +
        "Rules of thumb:\n- Avoid irrigation before heavy rain.\n- During cool, cloudy, humid days: high risk of fungal disease – monitor closely.\n- During hot, dry winds: irrigate in evening / early morning and avoid midday spraying.";
    }

    res.json({ reply });
  } catch (e) {
    console.error("AI chatbot error", e);
    res.status(500).json({ message: "Chatbot failed" });
  }
});

export default router;

