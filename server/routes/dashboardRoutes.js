import express from "express";
import {
  getAptitudeData,
  getCompanies,
  getLeaderboard,
  getLearningPaths,
  getPerformanceAnalytics,
  getResumeData,
  getTechnicalSkills,
  practiceTechnicalSkill,
  saveResumeData,
  toggleLearningPathLesson
} from "../controllers/dashboardController.js";
import authMiddleware, { optionalAuthMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

// Catalog & leaderboard endpoints accessible to all users (personalized when logged in)
router.get("/skills", optionalAuthMiddleware, getTechnicalSkills);
router.post("/skills/:title/practice", authMiddleware, practiceTechnicalSkill);

router.get("/aptitude", optionalAuthMiddleware, getAptitudeData);

router.get("/learning-paths", optionalAuthMiddleware, getLearningPaths);
router.post("/learning-paths/lesson", authMiddleware, toggleLearningPathLesson);

router.get("/companies", optionalAuthMiddleware, getCompanies);
router.get("/leaderboard", optionalAuthMiddleware, getLeaderboard);

router.get("/resume", optionalAuthMiddleware, getResumeData);
router.put("/resume", authMiddleware, saveResumeData);

router.get("/analytics", authMiddleware, getPerformanceAnalytics);

export default router;
