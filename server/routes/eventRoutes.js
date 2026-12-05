import express from "express";
import { streamEvents } from "../services/realtimeService.js";

const router = express.Router();

router.get("/stream", streamEvents);

export default router;
