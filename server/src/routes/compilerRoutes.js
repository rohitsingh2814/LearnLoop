import express from "express";
import { getLanguages, runCode } from "../controllers/compilerController.js";

const router = express.Router();

router.get("/languages", getLanguages);
router.post("/run", runCode);

export default router;
