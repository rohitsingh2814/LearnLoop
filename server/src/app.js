import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import authRoutes from "./routes/authRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import mcqRoutes from "./routes/mcqRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import { errorHandler } from "./middleware/errorMiddleware.js";

const app = express();

// Support comma-separated origins in FRONTEND_URL (for local dev and Docker)
const allowedOrigins = (process.env.FRONTEND_URL || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

app.use(
    cors({
        origin(origin, callback) {
            if (!origin || allowedOrigins.includes(origin)) {
                return callback(null, true);
            }
            return callback(new Error(`CORS origin not allowed: ${origin}`));
        },
        credentials: true
    })
);
app.use(express.json());
app.use(cookieParser());

// Basic health checks used by Docker and local verification
app.get("/health", (req, res) => {
    res.json({ success: true, message: "Backend is running" });
});

app.get("/", (req, res) => {
    res.json("Welcome to LearnLoop backend");
});

// Feature route groups
app.use("/api/auth", authRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/mcqs", mcqRoutes);
app.use("/api/events", eventRoutes);

// Centralized error handler must be registered after all routes
app.use(errorHandler);

export default app;
