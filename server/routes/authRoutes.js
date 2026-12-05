import express from "express";
import {
    getCurrentUser,
    googleAuth,
    logout
} from "../controllers/authController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/google", googleAuth);
router.post("/logout", logout);
router.get("/me", authMiddleware, getCurrentUser);

export default router;
