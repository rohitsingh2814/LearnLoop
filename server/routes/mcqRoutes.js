import express from "express";
import {
  clearQuizProgress,
  createAttempt,
  getAttempts,
  getMcqs,
  getQuizProgress,
  saveQuizProgress
} from "../controllers/mcqController.js";
import authMiddleware, { optionalAuthMiddleware } from "../middleware/authMiddleware.js";

const router = express.Router();

// Accessible for all users (counts + questions)
router.get("/", optionalAuthMiddleware, getMcqs);

// Authenticated user progress & score persistence
router.get("/progress", authMiddleware, getQuizProgress);
router.put("/progress", authMiddleware, saveQuizProgress);
router.delete("/progress", authMiddleware, clearQuizProgress);
router.get("/attempts", authMiddleware, getAttempts);
router.post("/attempts", authMiddleware, createAttempt);

export default router;
