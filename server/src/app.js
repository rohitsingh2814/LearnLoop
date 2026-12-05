import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import authRoutes from "./routes/authRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import mcqRoutes from "./routes/mcqRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import { errorHandler } from "./middleware/errorMiddleware.js";

const app = express();
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";

app.use(
    cors({
        origin: FRONTEND_URL,
        credentials: true
    })
);
app.use(express.json());
app.use(cookieParser());

app.get("/health", (req, res) => {
    res.json({ success: true, message: "Backend is running" });
});

app.get("/", (req, res) => {
    res.json("Welcome to LearnLoop backend");
});

app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/mcqs", mcqRoutes);
app.use("/api/events", eventRoutes);

app.use(errorHandler);

export default app;
