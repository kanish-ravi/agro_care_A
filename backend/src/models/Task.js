import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    cropId: { type: mongoose.Schema.Types.ObjectId, ref: "CurrentCrop", default: null, index: true },
    title: { type: String, required: true },
    notes: { type: String, default: "" },
    category: { type: String, default: "general" }, // irrigation / fertilizer / scouting / purchase / general
    dueDate: { type: Date, required: true, index: true },
    completed: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);

export default mongoose.model("Task", taskSchema);

