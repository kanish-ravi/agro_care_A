import mongoose from "mongoose";

const inputItemSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    name: { type: String, required: true },
    category: { type: String, default: "fertilizer" }, // fertilizer / pesticide / seed / tool
    quantity: { type: String, default: "" },
    notes: { type: String, default: "" },
    imageData: { type: String, default: "" }, // base64 or URL from user upload
    buyLink: { type: String, default: "" },
    rate: { type: Number, default: 0 },
    dueDate: { type: Date, default: null, index: true },
    purchased: { type: Boolean, default: false, index: true },
  },
  { timestamps: true },
);

export default mongoose.model("InputItem", inputItemSchema);

