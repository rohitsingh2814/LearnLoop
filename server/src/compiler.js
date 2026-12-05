import "./config/env.js";
import express from "express";
import cors from "cors";

import compilerRoutes from "./routes/compilerRoutes.js";
import { errorHandler } from "./middleware/errorMiddleware.js";
import { ensureCompilerImages, getCompilerHealth } from "./services/dockerRunnerService.js";

const app = express();
const PORT = Number(process.env.PORT || process.env.COMPILER_PORT) || 5001;

// Bind to 127.0.0.1 on host by default; set HOST=0.0.0.0 inside Docker
const HOST = process.env.HOST || "127.0.0.1";
const FRONTEND_URL = process.env.FRONTEND_URL || "http://localhost:5173";

// Reject unexpected browser origins (not a replacement for authentication)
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

app.use(cors({ origin: FRONTEND_URL }));
app.use(express.json({ limit: "512kb" }));

app.get("/health", async (req, res) => {
    const docker = await getCompilerHealth();

    res.status(docker.dockerConnected ? 200 : 503).json({
        success: docker.dockerConnected,
        message: docker.dockerConnected
            ? "LearnLoop compiler is running"
            : docker.dockerError,
        executionEngine: "Local Docker",
        ...docker
    });
});

app.get("/", (req, res) => {
    res.json({
        message: "Welcome to LearnLoop Compiler API",
        executionEngine: "Local Docker"
    });
});

app.use("/api/compiler", compilerRoutes);

app.use(errorHandler);

app.listen(PORT, HOST, () => {
    console.log(
        `LearnLoop compiler running at http://${HOST}:${PORT} (Java, C++, Python via Local Docker)`
    );

    ensureCompilerImages().catch((error) => {
        console.warn("Compiler image warmup failed:", error.message);
    });
});
