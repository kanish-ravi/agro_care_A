import express from "express";
import { authRequired } from "../middleware/auth.js";
import User from "../models/User.js";

const router = express.Router();

router.post("/update-location", authRequired, async (req, res) => {
  try {
    const { locationName, city, state, country, lat, lon } = req.body;
    
    const user = await User.findById(req.user.id);
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.location = {
      name: locationName || user.location?.name || "",
      city: city || user.location?.city || "",
      state: state || user.location?.state || "",
      country: country || user.location?.country || "",
      lat: lat || user.location?.lat || null,
      lon: lon || user.location?.lon || null,
    };

    await user.save();

    res.json({
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        displayName: user.displayName,
        location: user.location,
      },
    });
  } catch (e) {
    console.error("Update location error", e);
    res.status(500).json({ message: "Failed to update location" });
  }
});

export default router;
