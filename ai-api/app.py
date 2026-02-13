from flask import Flask, request, jsonify
from flask_cors import CORS

app = Flask(__name__)
CORS(app)


@app.route("/ai/crop-advisor", methods=["POST"])
def crop_advisor():
  payload = request.get_json(force=True)
  advisor_type = payload.get("type")
  data = payload.get("data", {})

  if advisor_type == "crop-suitability":
    return jsonify({
      "recommendations": [
        {
          "name": "Wheat",
          "score": 92,
          "fertilizer": "NPK 10-26-26 at sowing",
          "waterNeed": "Moderate",
          "season": data.get("season", "rabi")
        }
      ]
    })
  elif advisor_type == "risk-assessment":
    return jsonify({
      "level": "Medium",
      "score": 65,
      "weather": {
        "temperature": 30,
        "humidity": 70,
        "rainfall": "Light showers",
        "wind": 12
      },
      "risks": ["High humidity favours fungal disease"],
      "recommendations": ["Plan one preventive spray in next 3 days"]
    })
  elif advisor_type == "yield-prediction":
    return jsonify({
      "expectedYield": 42,
      "yieldUnit": "quintals",
      "lossPercentage": 8,
      "lossReasons": [
        {"factor": "Pest risk", "impact": 4},
        {"factor": "Water stress", "impact": 4}
      ],
      "comparison": [
        {"label": "Expected", "value": 42},
        {"label": "Best case", "value": 48}
      ]
    })
  elif advisor_type == "resource-planning":
    return jsonify({
      "fertilizer": [
        {"name": "Urea", "quantity": "80 kg/acre", "timing": "Tillering stage", "cost": 1500}
      ],
      "irrigation": {
        "frequency": "Every 5 days",
        "amount": "45 mm",
        "schedule": ["Irrigate in early morning", "Avoid midday irrigation"],
        "savings": 25
      },
      "totalCost": 5200,
      "savingsPercent": 18
    })

  return jsonify({"message": "Unknown advisor type"}), 400


@app.route("/ai/disease-detect", methods=["POST"])
def disease_detect():
  return jsonify({
    "disease": "Leaf Blight",
    "severity": "Medium",
    "confidence": 91,
    "cause": "Fungal infection favoured by high humidity",
    "prevention": [
      "Avoid overhead irrigation in late evening.",
      "Use disease-free certified seeds."
    ],
    "treatment": [
      "Apply recommended fungicide as per local guidelines.",
      "Remove and burn heavily infected leaves."
    ]
  })


@app.route("/ai/chatbot", methods=["POST"])
def chatbot():
  """
  Simple rule-based chatbot placeholder.
  In a real deployment, this would call an LLM or external AI service.
  """
  payload = request.get_json(force=True)
  messages = payload.get("messages", [])
  last = messages[-1]["content"] if messages else ""

  if "weather" in last.lower():
    reply = "For weather-sensitive crops, always check today’s temperature and rainfall before irrigation. In AgroCare AI, you’ll see this in the dashboard cards."
  elif "fertilizer" in last.lower():
    reply = "Use balanced NPK based on soil tests and growth stage. Avoid overuse of nitrogen to reduce lodging and pest attack."
  else:
    reply = "Thanks for your question! For best results, combine crop suitability, risk, and resource planning modules in AgroCare AI to plan your decisions."

  return jsonify({"reply": reply})

if __name__ == "__main__":
  app.run(host="0.0.0.0", port=8000, debug=True)

