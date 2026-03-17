import mongoose from "mongoose";

const journalEntrySchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    cropId: { type: mongoose.Schema.Types.ObjectId, ref: "CurrentCrop", default: null, index: true },
    date: { type: Date, required: true, index: true },
    title: { type: String, default: "" },
    content: { type: String, required: true },
    tags: [{ type: String }],
  },
  { timestamps: true },
);

export default mongoose.model("JournalEntry", journalEntrySchema);

