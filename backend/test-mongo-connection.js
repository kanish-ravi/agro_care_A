// Test MongoDB connection script
import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error("❌ MONGO_URI not found in .env file");
  console.log("\nPlease create backend/.env with:");
  console.log("MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/agrocare?retryWrites=true&w=majority");
  process.exit(1);
}

console.log("🔍 Testing MongoDB connection...");
console.log("URI:", MONGO_URI.replace(/\/\/([^:]+):([^@]+)@/, "//***:***@")); // Hide credentials

const mongooseOptions = {
  serverSelectionTimeoutMS: 10000,
  socketTimeoutMS: 45000,
  connectTimeoutMS: 10000,
  retryWrites: true,
  w: 'majority',
};

mongoose
  .connect(MONGO_URI, mongooseOptions)
  .then(() => {
    console.log("✅ MongoDB connection successful!");
    console.log("Database:", mongoose.connection.db.databaseName);
    mongoose.connection.close();
    process.exit(0);
  })
  .catch((err) => {
    console.error("❌ MongoDB connection failed!");
    console.error("\nError:", err.message);
    console.error("\nTroubleshooting:");
    console.error("1. Check MongoDB Atlas IP whitelist:");
    console.error("   - Go to MongoDB Atlas → Network Access");
    console.error("   - Add IP Address: 0.0.0.0/0 (for testing)");
    console.error("2. Verify connection string format:");
    console.error("   mongodb+srv://username:password@cluster.mongodb.net/dbname?retryWrites=true&w=majority");
    console.error("3. Check username/password are correct");
    console.error("4. Ensure cluster is running (not paused)");
    console.error("5. Check your internet connection");
    process.exit(1);
  });
