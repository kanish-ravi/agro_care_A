import mongoose from "mongoose";

const recommendationSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    cropName: { type: String, default: "" },
    fieldSize: { type: Number, default: 0 },
    growthStage: { type: String, default: "" },
    soilType: { type: String, default: "" },
    locationName: { type: String, default: "" },
    weatherSnapshot: {
      temperature: Number,
      humidity: Number,
      rainfall: Number,
      windSpeed: Number,
      day1Precipitation: Number,
    },
    disease: {
      name: { type: String, default: "" },
      severity: { type: String, default: "" },
      confidence: { type: Number, default: 0 },
    },
    farmHealthScore: { type: Number, default: 0 },
    farmHealthLevel: { type: String, default: "Moderate" }, // Healthy / Moderate / High Risk
    sowingAdvice: { type: String, default: "" },
    fertilizerAdvice: { type: String, default: "" },
    irrigationAdvice: { type: String, default: "" },
    riskAlerts: [{ type: String }],
    explanation: { type: String, default: "" },
  },
  { timestamps: true },
);

export default mongoose.model("Recommendation", recommendationSchema);

