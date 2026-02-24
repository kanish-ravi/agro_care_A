import express from "express";
import fetch from "node-fetch";

const router = express.Router();

const FLASK_BASE_URL = process.env.FLASK_BASE_URL || "http://localhost:8000";

router.post("/crop-advisor", async (req, res) => {
  try {
    const resp = await fetch(`${FLASK_BASE_URL}/ai/crop-advisor`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req.body || {}),
    });
    const data = await resp.json();
    res.status(resp.status).json(data);
  } catch (e) {
    console.error("AI crop-advisor error", e);
    res.status(500).json({ message: "AI advisor failed" });
  }
});

router.post("/disease-detect", async (req, res) => {
  try {
    const resp = await fetch(`${FLASK_BASE_URL}/ai/disease-detect`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(req.body || {}),
    });
    const data = await resp.json();
    res.status(resp.status).json(data);
  } catch (e) {
    console.error("AI disease-detect error", e);
    res.status(500).json({ message: "AI disease detection failed" });
  }
});

router.post("/chatbot", async (req, res) => {
  try {
    const { messages, userLocation } = req.body;
    const lastMessage = messages?.[messages.length - 1]?.content || "";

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
                content: "You are AgroBot, an AI farming assistant. Provide accurate agricultural advice. Always include relevant proof links from Wikipedia, FAO, ICAR, or government agriculture websites when discussing crops.",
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
                    text: `You are AgroBot, an AI farming assistant. Provide accurate agricultural advice. User's location: ${userLocation || "Not specified"}. Question: ${lastMessage}`,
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
      "Thanks for your question! You can use Crop Suitability, Risk Assessment, Yield Prediction and Resource Planning modules for detailed, location-based guidance.";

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
    } else if (q.includes("disease") || q.includes("leaf") || q.includes("spot") || q.includes("infection")) {
      reply =
        "For disease diagnosis:\n\n" +
        "1. Open **AgroVision AI – Disease Detection**.\n" +
        "2. Upload a **clear photo** of the affected leaf (good light, close‑up).\n" +
        "3. The system will suggest **probable disease, severity, prevention and treatment options**.\n\n" +
        "Field hygiene tips:\n- Remove and destroy heavily infected plant parts.\n- Avoid working in fields when foliage is wet.\n- Prefer recommended bio‑control or low‑residue fungicides/pesticides from local agri‑officers.";
    } else if (q.includes("weather") || q.includes("rain") || q.includes("temperature")) {
      reply =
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

