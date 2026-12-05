import "./config/env.js";
import dns from "node:dns";
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";

import connectDB from "./config/database.js";
import { seedDatabase } from "./seed/seedData.js";
import authRoutes from "./routes/authRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import mcqRoutes from "./routes/mcqRoutes.js";
import eventRoutes from "./routes/eventRoutes.js";
import { errorHandler } from "./middleware/errorMiddleware.js";

// Use Cloudflare DNS for MongoDB Atlas SRV resolution
dns.setServers(["1.1.1.1"]);

const app = express();
const PORT = Number(process.env.PORT) || 5000;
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

const startServer = async () => {
    try {
        await connectDB();
        await seedDatabase();

        app.listen(PORT, () => {
            console.log(`Server is running on port ${PORT}`);
        });
    } catch (error) {
        console.error("Server startup failed:", error.message);
        process.exit(1);
    }
};

startServer();
