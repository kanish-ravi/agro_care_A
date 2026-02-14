import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";

import authRoutes from "./routes/auth.js";
import weatherRoutes from "./routes/weather.js";
import aiRoutes from "./routes/ai.js";
import currentCropRoutes from "./routes/currentCrop.js";
import notificationRoutes from "./routes/notifications.js";
import cropRecommendationRoutes from "./routes/cropRecommendation.js";
import profileRoutes from "./routes/profile.js";

dotenv.config();

const app = express();

app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:8080", "http://127.0.0.1:8080"],
    credentials: true,
  }),
);

app.use(express.json());

app.use("/api/auth", authRoutes);
app.use("/api/weather", weatherRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/current-crop", currentCropRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/crop-recommendation", cropRecommendationRoutes);
app.use("/api/profile", profileRoutes);

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error("Missing MONGO_URI in .env");
  process.exit(1);
}

mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(PORT, () => {
      console.log(`Backend running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Mongo connect error", err);
    process.exit(1);
  });

