import mongoose from "mongoose";

const testAttemptSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    mode: { type: String, required: true },
    category: { type: String, default: "Mixed" },
    correct: { type: Number, required: true },
    total: { type: Number, required: true },
    score: { type: Number, required: true },
    xpEarned: { type: Number, default: 0 },
    durationMinutes: { type: Number, default: 5 },
    answers: { type: Map, of: String, default: {} }
  },
  { timestamps: true }
);

const TestAttempt = mongoose.model("TestAttempt", testAttemptSchema);

export default TestAttempt;
