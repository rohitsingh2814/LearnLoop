import mongoose from "mongoose";

const technicalSkillSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, unique: true, trim: true },
    defaultProgress: { type: Number, default: 0 },
    questions: { type: Number, default: 0 },
    level: { type: String, default: "Beginner" },
    order: { type: Number, default: 0 }
  },
  { timestamps: true }
);

const aptitudeCategorySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, unique: true, trim: true },
    topics: { type: String, required: true },
    questions: { type: Number, default: 0 },
    order: { type: Number, default: 0 }
  },
  { timestamps: true }
);

const aptitudeMockSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, unique: true, trim: true },
    category: { type: String, required: true },
    duration: { type: String, required: true },
    defaultScore: { type: String, default: "0%" },
    order: { type: Number, default: 0 }
  },
  { timestamps: true }
);

const learningPathSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, unique: true, trim: true },
    defaultCompletion: { type: Number, default: 0 },
    levels: [
      {
        name: { type: String, required: true },
        lessons: { type: [String], default: [] }
      }
    ],
    order: { type: Number, default: 0 }
  },
  { timestamps: true }
);

const companySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    questions: { type: Number, default: 0 },
    aptitude: { type: [String], default: [] },
    technical: { type: [String], default: [] },
    interview: { type: String, default: "" },
    order: { type: Number, default: 0 }
  },
  { timestamps: true }
);

const resumeTemplateSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    description: { type: String, required: true },
    order: { type: Number, default: 0 }
  },
  { timestamps: true }
);

export const TechnicalSkill = mongoose.model("TechnicalSkill", technicalSkillSchema);
export const AptitudeCategory = mongoose.model("AptitudeCategory", aptitudeCategorySchema);
export const AptitudeMock = mongoose.model("AptitudeMock", aptitudeMockSchema);
export const LearningPath = mongoose.model("LearningPath", learningPathSchema);
export const Company = mongoose.model("Company", companySchema);
export const ResumeTemplate = mongoose.model("ResumeTemplate", resumeTemplateSchema);
