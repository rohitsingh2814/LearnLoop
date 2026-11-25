import express from "express";

import {
    runCode
} from "../controllers/compilerController.js";

const router = express.Router();

// Supported programming languages
router.get("/languages", (req, res) => {
    res.json([
        {
            id: "java",
            name: "Java",
            filename: "Main.java"
        },
        {
            id: "cpp",
            name: "C++",
            filename: "main.cpp"
        },
        {
            id: "python",
            name: "Python",
            filename: "main.py"
        }
    ]);
});

// Compile and execute code
router.post("/run", runCode);

export default router;