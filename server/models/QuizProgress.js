import mongoose from "mongoose";

const quizProgressSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true
    },
    screen: { type: String, default: "quiz" },
    mode: { type: String, required: true },
    questionIds: { type: [Number], default: [] },
    questionIndex: { type: Number, default: 0 },
    answers: { type: Map, of: String, default: {} }
  },
  { timestamps: true }
);

const QuizProgress = mongoose.model("QuizProgress", quizProgressSchema);

export default QuizProgress;
