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

const MONGO_URI = process.env.MONGO_URI;
const PREFERRED_PORT = parseInt(process.env.PORT || "5000", 10);

if (!MONGO_URI) {
  console.error("Missing MONGO_URI in .env");
  process.exit(1);
}

function tryListen(port) {
  return new Promise((resolve, reject) => {
    const server = app.listen(port);
    server.once("listening", () => resolve(server));
    server.once("error", reject);
  });
}

mongoose
  .connect(MONGO_URI)
  .then(async () => {
    console.log("MongoDB connected");
    let port = PREFERRED_PORT;
    const maxAttempts = 5;
    for (let attempt = 0; attempt < maxAttempts; attempt++) {
      try {
        await tryListen(port);
        console.log(`Backend running on http://localhost:${port}`);
        return;
      } catch (err) {
        if (err.code === "EADDRINUSE" && attempt < maxAttempts - 1) {
          console.warn(`Port ${port} in use, trying ${port + 1}...`);
          port++;
        } else {
          console.error("Server listen error", err);
          process.exit(1);
        }
      }
    }
  })
  .catch((err) => {
    console.error("Mongo connect error", err);
    process.exit(1);
  });

