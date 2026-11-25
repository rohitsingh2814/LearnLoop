import {
    executeCode
} from "../services/dockerRunnerService.js";

// Supported programming languages
const supportedLanguages = [
    "java",
    "cpp",
    "python"
];

// Maximum source code length
const MAX_CODE_LENGTH = 50000;

// Maximum custom input length
const MAX_INPUT_LENGTH = 10000;

// Track active executions
let activeExecutions = 0;

// Limit simultaneous execution requests
const MAX_CONCURRENT_EXECUTIONS = 1;

// Compile and execute a program
export const runCode = async (req, res) => {

    const {
        language,
        code,
        input = ""
    } = req.body ?? {};

    // Validate programming language
    if (!supportedLanguages.includes(language)) {
        return res.status(400).json({
            success: false,
            message: "Unsupported programming language."
        });
    }

    // Validate source code
    if (
        typeof code !== "string" ||
        code.trim().length === 0
    ) {
        return res.status(400).json({
            success: false,
            message: "Please write some code before running."
        });
    }

    // Validate source code length
    if (code.length > MAX_CODE_LENGTH) {
        return res.status(400).json({
            success: false,
            message: "Source code exceeds the allowed size."
        });
    }

    // Validate custom input
    if (typeof input !== "string") {
        return res.status(400).json({
            success: false,
            message: "Custom input must be text."
        });
    }

    // Validate custom input length
    if (input.length > MAX_INPUT_LENGTH) {
        return res.status(400).json({
            success: false,
            message: "Custom input exceeds the allowed size."
        });
    }

    // Check simultaneous executions
    if (activeExecutions >= MAX_CONCURRENT_EXECUTIONS) {
        return res.status(429).json({
            success: false,
            message: "Another program is running. Try again shortly."
        });
    }

    activeExecutions++;

    try {

        // Execute using the local Docker service
        const result = await executeCode(
            language,
            code,
            input
        );

        // Return the result
        return res.status(200).json(result);

    } catch (error) {

        console.error(
            "Compiler request failed:",
            error.message
        );

        return res.status(
            error.statusCode || 500
        ).json({
            success: false,

            message: error.statusCode
                ? error.message
                : "An unexpected compiler error occurred."
        });

    } finally {

        // Allow the next execution request
        activeExecutions--;
    }
};