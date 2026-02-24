import mongoose from "mongoose";

const currentCropSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    cropName: { type: String, required: true },
    fieldSize: { type: Number, required: true }, // in acres
    landName: { type: String, default: "" },
    location: {
      name: { type: String, default: "" },
      city: { type: String, default: "" },
      state: { type: String, default: "" },
      country: { type: String, default: "" },
      lat: { type: Number, default: null },
      lon: { type: Number, default: null },
    },
    startDate: { type: Date, required: true },
    expectedHarvestDate: { type: Date },
    currentStage: {
      type: String,
      enum: ["seeding", "germination", "vegetative", "flowering", "harvest"],
      default: "seeding",
    },
    totalInvestment: { type: Number, default: 0 },
    dailyLogs: [
      {
        date: Date,
        weather: {
          temperature: Number,
          humidity: Number,
          rainfall: Number,
          windSpeed: Number,
        },
        waterUsed: Number, // liters
        fertilizerApplied: String,
        pestControl: String,
        notes: String,
      },
    ],
    finalYield: { type: Number, default: 0 }, // in quantity
    marketPrice: { type: Number, default: 0 }, // per quantity
    totalRevenue: { type: Number, default: 0 },
    profit: { type: Number, default: 0 },
    isCompleted: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export default mongoose.model("CurrentCrop", currentCropSchema);
