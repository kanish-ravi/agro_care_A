import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    username: { type: String, unique: true, required: true },
    email: { type: String, unique: true, required: true },
    passwordHash: { type: String, required: true },
    displayName: { type: String, default: "Farmer" },
    location: {
      name: String,
      city: String,
      state: String,
      country: String,
      lat: Number,
      lon: Number,
    },
    currentCrop: { type: mongoose.Schema.Types.ObjectId, ref: "CurrentCrop", default: null },
    readNotificationIds: { type: [String], default: [] },
    dismissedNotificationIds: { type: [String], default: [] },
  },
  { timestamps: true },
);

export default mongoose.model("User", userSchema);
