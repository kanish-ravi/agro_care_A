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

    // Fallback to Flask or simple rule-based
    const resp = await fetch(`${FLASK_BASE_URL}/ai/chatbot`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ messages, userLocation }),
    });
    
    if (resp.ok) {
      const data = await resp.json();
      return res.json(data);
    }

    // Final fallback
    let reply = "Thanks for your question! For best results, use the crop suitability, risk assessment, and resource planning modules.";
    
    if (lastMessage.toLowerCase().includes("weather")) {
      reply = "Check today's weather in your dashboard. For weather-sensitive crops, monitor temperature and rainfall before irrigation.";
    } else if (lastMessage.toLowerCase().includes("fertilizer")) {
      reply = "Use balanced NPK based on soil tests and growth stage. Avoid overuse of nitrogen. Check the Resource Planning module for specific recommendations.";
    } else if (lastMessage.toLowerCase().includes("crop")) {
      reply = "Use the Crop Suitability module to find the best crops for your location and soil conditions. Each recommendation includes proof links from trusted sources.";
    }

    res.json({ reply });
  } catch (e) {
    console.error("AI chatbot error", e);
    res.status(500).json({ message: "Chatbot failed" });
  }
});

export default router;

