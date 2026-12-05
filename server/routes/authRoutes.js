import express from "express";
import {
  getCurrentUser,
  googleAuth,
  logout,
  updateProfile
} from "../controllers/authController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/google", googleAuth);
router.post("/logout", logout);
router.get("/me", authMiddleware, getCurrentUser);
router.put("/profile", authMiddleware, updateProfile);

export default router;
