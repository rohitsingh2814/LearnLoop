import mongoose from "mongoose";

const mcqSchema = new mongoose.Schema(
  {
    questionId: { type: Number, required: true, unique: true },
    category: { type: String, required: true, index: true },
    company: { type: String, default: null, index: true },
    question: { type: String, required: true },
    options: { type: [String], required: true },
    answer: { type: String, required: true },
    answerText: { type: String, required: true }
  },
  { timestamps: true }
);

const Mcq = mongoose.model("Mcq", mcqSchema);

export default Mcq;
