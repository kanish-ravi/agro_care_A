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
import summaryRoutes from "./routes/summary.js";
import recommendationsRoutes from "./routes/recommendations.js";
import reviewsRoutes from "./routes/reviews.js";
import tasksRoutes from "./routes/tasks.js";
import inputsRoutes from "./routes/inputs.js";
import journalRoutes from "./routes/journal.js";

dotenv.config();

const app = express();

const corsOriginsFromEnv = (process.env.CORS_ORIGINS || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const corsOrigins = [
  "http://localhost:5173",
  "http://localhost:8080",
  "http://127.0.0.1:8080",
  ...corsOriginsFromEnv,
];

app.use(
  cors({
    origin: corsOrigins.length ? corsOrigins : true,
    credentials: true,
  }),
);

// Increase JSON payload limit (leaf images, AI requests)
app.use(express.json({ limit: "12mb" }));
app.use(express.urlencoded({ extended: true, limit: "12mb" }));

// Fast-fail API calls when DB is unavailable (prevents long timeouts + noisy logs)
app.use((req, res, next) => {
  if (!req.path.startsWith("/api")) return next();
  if (req.path === "/api/health") return next();

  const ready = mongoose.connection.readyState === 1;
  if (!ready) {
    return res.status(503).json({ message: "Database temporarily unavailable. Please try again." });
  }
  next();
});

app.use("/api/auth", authRoutes);
app.use("/api/weather", weatherRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/current-crop", currentCropRoutes);
app.use("/api/notifications", notificationRoutes);
app.use("/api/crop-recommendation", cropRecommendationRoutes);
app.use("/api/profile", profileRoutes);
app.use("/api/summary", summaryRoutes);
app.use("/api/recommendations", recommendationsRoutes);
app.use("/api/reviews", reviewsRoutes);
app.use("/api/tasks", tasksRoutes);
app.use("/api/inputs", inputsRoutes);
app.use("/api/journal", journalRoutes);

app.get("/api/health", (_req, res) => {
  const mongoStatus = mongoose.connection.readyState === 1 ? "connected" : "disconnected";
  res.json({ 
    status: "ok", 
    mongodb: mongoStatus,
    timestamp: new Date().toISOString()
  });
});

// Handle large payload errors cleanly
app.use((err, _req, res, next) => {
  if (err?.type === "entity.too.large") {
    return res.status(413).json({ message: "Payload too large. Please upload a smaller image/file." });
  }
  next(err);
});

const MONGO_URI = process.env.MONGO_URI;
const PREFERRED_PORT = parseInt(process.env.PORT || "5000", 10);

if (!MONGO_URI) {
  console.error("Missing MONGO_URI in .env");
  process.exit(1);
}

if (!process.env.JWT_SECRET) {
  console.warn("Missing JWT_SECRET in .env — auth tokens will be invalid. Copy backend/.env.example to .env and set JWT_SECRET.");
}

function tryListen(port) {
  return new Promise((resolve, reject) => {
    const server = app.listen(port);
    server.once("listening", () => resolve(server));
    server.once("error", reject);
  });
}

// MongoDB connection options for better reliability
const mongooseOptions = {
  serverSelectionTimeoutMS: 10000, // 10 seconds
  socketTimeoutMS: 45000,
  connectTimeoutMS: 10000,
  retryWrites: true,
  w: 'majority',
  maxPoolSize: 10,
};

mongoose
  .connect(MONGO_URI, mongooseOptions)
  .then(async () => {
    console.log("MongoDB connected successfully");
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
    console.error("MongoDB connection error:", err.message);
    console.error("\nTroubleshooting tips:");
    console.error("1. Check your MongoDB Atlas IP whitelist - add 0.0.0.0/0 for testing");
    console.error("2. Verify your MONGO_URI in backend/.env file");
    console.error("3. Check your internet connection");
    console.error("4. Ensure MongoDB Atlas cluster is running");
    console.error("\nFor local MongoDB, use: mongodb://localhost:27017/agrocare");
    console.error("\nError details:", err);
    process.exit(1);
  });

