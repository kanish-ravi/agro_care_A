import mongoose from "mongoose";

const summarySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    featureType: {
      type: String,
      required: true,
      enum: [
        "Crop Risk Assessment",
        "Crop Suitability",
        "Yield Prediction",
        "Resource Planning",
        "Disease Detection",
        "Current Crop",
        "Market Prices",
        "Crops",
        "Profit & Loss",
        "Revenue",
        "Other",
      ],
    },
    title: { type: String, required: true },
    content: { type: String, required: true },
    metadata: {
      type: Map,
      of: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  { timestamps: true }
);

export default mongoose.model("Summary", summarySchema);
