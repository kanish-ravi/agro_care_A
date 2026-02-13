import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    username: { type: String, unique: true, required: true },
    passwordHash: { type: String, required: true },
    displayName: { type: String, default: "Farmer" },
    location: {
      name: String,
      lat: Number,
      lon: Number,
    },
  },
  { timestamps: true },
);

export default mongoose.model("User", userSchema);

