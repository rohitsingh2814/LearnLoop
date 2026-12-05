import {
    executeCode,
    getSupportedLanguages,
    isSupportedLanguage
} from "../services/dockerRunnerService.js";

// Maximum source code length
const MAX_CODE_LENGTH = 50000;

// Maximum custom input length
const MAX_INPUT_LENGTH = 10000;

// Limit simultaneous execution requests
const MAX_CONCURRENT_EXECUTIONS = 1;

let activeExecutions = 0;

export const getLanguages = (req, res) => {
    res.json(getSupportedLanguages());
};

export const runCode = async (req, res) => {
    const { language, code, input = "" } = req.body ?? {};

    if (!isSupportedLanguage(language)) {
        return res.status(400).json({
            success: false,
            message: "Unsupported programming language."
        });
    }

    if (typeof code !== "string" || code.trim().length === 0) {
        return res.status(400).json({
            success: false,
            message: "Please write some code before running."
        });
    }

    if (code.length > MAX_CODE_LENGTH) {
        return res.status(400).json({
            success: false,
            message: "Source code exceeds the allowed size."
        });
    }

    if (typeof input !== "string") {
        return res.status(400).json({
            success: false,
            message: "Custom input must be text."
        });
    }

    if (input.length > MAX_INPUT_LENGTH) {
        return res.status(400).json({
            success: false,
            message: "Custom input exceeds the allowed size."
        });
    }

    if (activeExecutions >= MAX_CONCURRENT_EXECUTIONS) {
        return res.status(429).json({
            success: false,
            message: "Another program is running. Try again shortly."
        });
    }

    activeExecutions++;

    try {
        const result = await executeCode(language, code, input);
        return res.status(200).json(result);
    } catch (error) {
        console.error("Compiler request failed:", error.message);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.statusCode
                ? error.message
                : "An unexpected compiler error occurred."
        });
    } finally {
        activeExecutions--;
    }
};
