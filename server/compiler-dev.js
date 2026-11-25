import express from "express";
import cors from "cors";

import compilerRoutes from "./routes/compilerRoutes.js";

// Create Express application
const app = express();

// Compiler backend uses port 5001
// Original LearnLoop backend remains on port 5000
const PORT = 5001;

// Restrict the compiler backend to the local computer
const HOST = "127.0.0.1";

// Allowed frontend address
const FRONTEND_URL = "http://localhost:5173";

// Reject unexpected browser origins
// This check is not a replacement for authentication
app.use((req, res, next) => {
    const origin = req.headers.origin;

    if (origin && origin !== FRONTEND_URL) {
        return res.status(403).json({
            success: false,
            message: "Origin not allowed."
        });
    }

    next();
});

// Configure CORS
app.use(
    cors({
        origin: FRONTEND_URL
    })
);

// Parse incoming JSON requests
app.use(
    express.json({
        limit: "512kb"
    })
);

// Health check endpoint
app.get("/health", (req, res) => {
    res.json({
        success: true,
        message: "LearnLoop compiler is running",
        executionEngine: "Local Docker"
    });
});

// Root endpoint
app.get("/", (req, res) => {
    res.json({
        message: "Welcome to LearnLoop Compiler API",
        executionEngine: "Local Docker"
    });
});

// Compiler API routes
app.use("/api/compiler", compilerRoutes);

// Handle invalid requests and server errors
app.use((err, req, res, next) => {
    if (res.headersSent) {
        return next(err);
    }

    res.status(err.status || 500).json({
        success: false,
        message: "Invalid request or server error."
    });
});

// Start the compiler backend
app.listen(PORT, HOST, () => {
    console.log(
        `LearnLoop compiler running at http://${HOST}:${PORT}`
    );

    console.log(
        "Execution engine: Local Docker"
    );

    console.log(
        "Supported languages: Java, C++, Python"
    );

    console.log(
        "No paid API required"
    );

    console.log(
        "MongoDB connection is not required"
    );

    console.log(
        "Local development mode"
    );
});