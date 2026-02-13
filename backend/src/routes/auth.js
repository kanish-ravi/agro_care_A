import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const router = express.Router();

function signToken(user) {
  return jwt.sign(
    { id: user._id, username: user.username, displayName: user.displayName },
    process.env.JWT_SECRET,
    { expiresIn: "7d" },
  );
}

router.post("/signup", async (req, res) => {
  try {
    const { username, password, locationName, lat, lon } = req.body;
    if (!username || !password) {
      return res.status(400).json({ message: "Username and password required" });
    }

    const existing = await User.findOne({ username });
    if (existing) {
      return res.status(409).json({ message: "Username already exists" });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      username,
      passwordHash,
      // For demo: show "Ranjith" as the main user name
      displayName: "Ranjith",
      location: {
        name: locationName,
        lat,
        lon,
      },
    });

    const token = signToken(user);
    res.json({
      token,
      user: {
        id: user._id,
        username: user.username,
        displayName: user.displayName,
        location: user.location,
      },
    });
  } catch (e) {
    console.error("Signup error", e);
    res.status(500).json({ message: "Signup failed" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });

    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });

    const token = signToken(user);
    res.json({
      token,
      user: {
        id: user._id,
        username: user.username,
        displayName: user.displayName,
        location: user.location,
      },
    });
  } catch (e) {
    console.error("Login error", e);
    res.status(500).json({ message: "Login failed" });
  }
});

export default router;

