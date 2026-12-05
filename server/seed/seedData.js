import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  AptitudeCategory,
  AptitudeMock,
  Company,
  LearningPath,
  ResumeTemplate,
  TechnicalSkill
} from "../models/Catalog.js";
import Mcq from "../models/Mcq.js";
import User from "../models/User.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const technicalSkillsSeed = [
  { title: "Java", defaultProgress: 72, questions: 128, level: "Intermediate", order: 1 },
  { title: "Python", defaultProgress: 68, questions: 116, level: "Intermediate", order: 2 },
  { title: "SQL", defaultProgress: 84, questions: 92, level: "Advanced", order: 3 },
  { title: "DSA", defaultProgress: 61, questions: 240, level: "Intermediate", order: 4 },
  { title: "OOP", defaultProgress: 76, questions: 74, level: "Intermediate", order: 5 },
  { title: "DBMS", defaultProgress: 79, questions: 88, level: "Advanced", order: 6 },
  { title: "Operating Systems", defaultProgress: 58, questions: 96, level: "Beginner", order: 7 },
  { title: "Computer Networks", defaultProgress: 64, questions: 102, level: "Intermediate", order: 8 },
  { title: "React", defaultProgress: 70, questions: 108, level: "Intermediate", order: 9 }
];

const aptitudeCategoriesSeed = [
  { title: "Quantitative Aptitude", topics: "Percentages, profit & loss, time and work", questions: 36, order: 1 },
  { title: "Logical Reasoning", topics: "Puzzles, arrangements, syllogisms", questions: 30, order: 2 },
  { title: "Verbal Ability", topics: "Grammar, reading, vocabulary", questions: 28, order: 3 },
  { title: "Data Interpretation", topics: "Tables, charts and caselets", questions: 24, order: 4 }
];

const aptitudeMocksSeed = [
  { title: "Foundation Aptitude", category: "Mixed", duration: "30 min", defaultScore: "82%", order: 1 },
  { title: "Quantitative Sprint", category: "Quantitative Aptitude", duration: "25 min", defaultScore: "76%", order: 2 },
  { title: "Logical Reasoning Set", category: "Logical Reasoning", duration: "35 min", defaultScore: "88%", order: 3 }
];

const learningPathsSeed = [
  {
    title: "SQL",
    defaultCompletion: 78,
    order: 1,
    levels: [
      { name: "Beginner", lessons: ["Database fundamentals", "SELECT and filtering", "Joins and aggregates"] },
      { name: "Intermediate", lessons: ["Subqueries", "Indexes", "Views and transactions"] },
      { name: "Advanced", lessons: ["Query optimization", "Stored procedures", "Normalization"] }
    ]
  },
  {
    title: "Java",
    defaultCompletion: 64,
    order: 2,
    levels: [
      { name: "Beginner", lessons: ["Java syntax", "Classes and objects", "Collections"] },
      { name: "Intermediate", lessons: ["Streams", "Exceptions", "Multithreading"] },
      { name: "Advanced", lessons: ["Design patterns", "JVM internals", "Spring basics"] }
    ]
  },
  {
    title: "Python",
    defaultCompletion: 71,
    order: 3,
    levels: [
      { name: "Beginner", lessons: ["Variables", "Control flow", "Functions"] },
      { name: "Intermediate", lessons: ["OOP", "Modules", "File handling"] },
      { name: "Advanced", lessons: ["Decorators", "Async Python", "Testing"] }
    ]
  },
  {
    title: "React",
    defaultCompletion: 56,
    order: 4,
    levels: [
      { name: "Beginner", lessons: ["JSX", "Components", "Props and state"] },
      { name: "Intermediate", lessons: ["Hooks", "Routing", "Context API"] },
      { name: "Advanced", lessons: ["Performance", "Testing", "State architecture"] }
    ]
  },
  {
    title: "DSA",
    defaultCompletion: 60,
    order: 5,
    levels: [
      { name: "Beginner", lessons: ["Arrays", "Strings", "Complexity"] },
      { name: "Intermediate", lessons: ["Recursion", "Trees", "Graphs"] },
      { name: "Advanced", lessons: ["Dynamic programming", "Greedy", "Advanced graphs"] }
    ]
  }
];

const companiesSeed = [
  { name: "TCS", questions: 180, aptitude: ["Quantitative", "Reasoning", "Verbal"], technical: ["Java", "SQL", "OOP"], interview: "Technical and managerial rounds", order: 1 },
  { name: "Infosys", questions: 210, aptitude: ["Puzzles", "Quantitative", "Verbal"], technical: ["DSA", "DBMS", "Java"], interview: "Technical, coding and HR rounds", order: 2 },
  { name: "Wipro", questions: 165, aptitude: ["Quantitative", "Logical", "English"], technical: ["Python", "SQL", "OS"], interview: "Coding, technical and HR rounds", order: 3 },
  { name: "Accenture", questions: 195, aptitude: ["Quantitative", "Reasoning", "Verbal"], technical: ["Java", "React", "DBMS"], interview: "Communication and technical rounds", order: 4 },
  { name: "Capgemini", questions: 172, aptitude: ["Quantitative", "Reasoning", "Verbal"], technical: ["Java", "SQL", "CN"], interview: "Technical, games and HR rounds", order: 5 },
  { name: "IBM", questions: 188, aptitude: ["Quantitative", "Puzzles", "Verbal"], technical: ["DSA", "Cloud", "SQL"], interview: "Coding, technical and HR rounds", order: 6 },
  { name: "Cognizant", questions: 176, aptitude: ["Quantitative", "Logical", "Verbal"], technical: ["Java", "Python", "DBMS"], interview: "Technical and HR interviews", order: 7 }
];

const resumeTemplatesSeed = [
  { name: "Classic", description: "Clean single-column professional layout", order: 1 },
  { name: "Modern", description: "Balanced sections with a strong header", order: 2 },
  { name: "Minimal", description: "Compact layout for technical roles", order: 3 }
];

const leaderboardUsersSeed = [
  { name: "Aarav Sharma", email: "aarav.sharma@learnloop.seed", username: "aarav_sharma", xp: 9840, streak: 42, studyMinutes: 3120, achievement: "Streak Master" },
  { name: "Meera Nair", email: "meera.nair@learnloop.seed", username: "meera_nair", xp: 9510, streak: 35, studyMinutes: 2880, achievement: "DSA Champion" },
  { name: "Rohan Verma", email: "rohan.verma@learnloop.seed", username: "rohan_verma", xp: 9275, streak: 31, studyMinutes: 2740, achievement: "Quiz Expert" },
  { name: "Ishita Rao", email: "ishita.rao@learnloop.seed", username: "ishita_rao", xp: 8940, streak: 28, studyMinutes: 2510, achievement: "Consistent Learner" },
  { name: "Kabir Singh", email: "kabir.singh@learnloop.seed", username: "kabir_singh", xp: 8620, streak: 24, studyMinutes: 2290, achievement: "Aptitude Ace" },
  { name: "Ananya Das", email: "ananya.das@learnloop.seed", username: "ananya_das", xp: 8315, streak: 21, studyMinutes: 2140, achievement: "Fast Finisher" }
];

export const DEFAULT_RESUME_SAMPLE = {
  template: "Modern",
  personal: {
    name: "Aarav Sharma",
    role: "Frontend Developer",
    email: "aarav.sharma@example.com",
    phone: "+91 98765 43210",
    location: "Bengaluru, India"
  },
  summary:
    "Computer Science graduate building responsive, accessible web applications with React and modern JavaScript.",
  education: "B.Tech in Computer Science, 2022-2026",
  skills: ["JavaScript", "React", "SQL", "Java", "DSA"],
  projects: ["LearnLoop Dashboard", "Inventory Management System"],
  experience: ["Frontend Intern - WebWorks (2025)"]
};

export const SAMPLE_APTITUDE_MCQ = {
  question:
    "A person completes a job in 12 days. In how many days can two people complete the same job together?",
  options: ["3 days", "6 days", "8 days", "24 days"],
  answer: 1
};

async function upsertByKey(Model, items, keyField) {
  if (!items.length) return;
  const ops = items.map((item) => ({
    updateOne: {
      filter: { [keyField]: item[keyField] },
      update: { $setOnInsert: item },
      upsert: true
    }
  }));
  await Model.bulkWrite(ops, { ordered: false });
}

export async function seedDatabase() {
  try {
    await upsertByKey(TechnicalSkill, technicalSkillsSeed, "title");
    await upsertByKey(AptitudeCategory, aptitudeCategoriesSeed, "title");
    await upsertByKey(AptitudeMock, aptitudeMocksSeed, "title");
    await upsertByKey(LearningPath, learningPathsSeed, "title");
    await upsertByKey(Company, companiesSeed, "name");
    await upsertByKey(ResumeTemplate, resumeTemplatesSeed, "name");

    const mcqsRaw = fs.readFileSync(path.join(__dirname, "mcqs.json"), "utf8");
    const mcqs = JSON.parse(mcqsRaw).map((item) => ({
      questionId: item.id,
      category: item.category,
      company: item.company || null,
      question: item.question,
      options: item.options,
      answer: item.answer,
      answerText: item.answerText
    }));

    const existingCount = await Mcq.countDocuments();
    await upsertByKey(Mcq, mcqs, "questionId");
    const newCount = await Mcq.countDocuments();
    if (newCount > existingCount) {
      console.log(`Seeded ${newCount - existingCount} new MCQs into MongoDB (total: ${newCount})`);
    }

    // Seed baseline leaderboard users if no seed users exist yet
    for (const student of leaderboardUsersSeed) {
      await User.updateOne(
        { email: student.email },
        {
          $setOnInsert: {
            ...student,
            role: "student",
            isVerified: true,
            isActive: true
          }
        },
        { upsert: true }
      );
    }

    console.log("Database seed check completed");
  } catch (error) {
    console.error("Database seeding error:", error.message);
  }
}
