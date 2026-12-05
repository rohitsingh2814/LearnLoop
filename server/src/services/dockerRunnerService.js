import { spawn, execFile } from "node:child_process";
import { promisify } from "node:util";
import { randomUUID } from "node:crypto";

const execFileAsync = promisify(execFile);

const pullingImages = new Set();

// Maximum combined output size: 64 KiB
const MAX_OUTPUT = 64 * 1024;

// Maximum time for the attached Docker process
const EXECUTION_TIMEOUT = 30000;

// Configuration for supported programming languages
const languages = {
    java: {
        id: "java",
        name: "Java",
        image: "eclipse-temurin:21-jdk",
        filename: "Main.java",

        compile: `compile javac \
-J-Xmx128m \
-J-XX:ActiveProcessorCount=1 \
-J-XX:-UsePerfData Main.java`,

        run: `run java \
-Xmx128m \
-XX:ActiveProcessorCount=1 \
-XX:-UsePerfData \
-cp /work Main`
    },

    cpp: {
        id: "cpp",
        name: "C++",
        image: "gcc:14",
        filename: "main.cpp",

        compile: "compile g++ -std=c++17 -O0 main.cpp -o main",

        run: "run ./main"
    },

    python: {
        id: "python",
        name: "Python",
        image: "python:3.12-slim",
        filename: "main.py",

        compile: "",

        run: "run python -I -B -u main.py"
    }
};

export function isSupportedLanguage(language) {
    return Object.prototype.hasOwnProperty.call(languages, language);
}

export function getSupportedLanguages() {
    return Object.values(languages).map(({ id, name, filename }) => ({
        id,
        name,
        filename
    }));
}

function getDockerErrorMessage(error, image) {
    const rawDetails = `${error?.stderr || ""}\n${error?.message || ""}`.trim();
    const details = rawDetails.toLowerCase();

    if (error?.code === "ENOENT") {
        return "Docker CLI was not found in the compiler environment. Rebuild the compiler container.";
    }

    if (
        details.includes("no such image") ||
        details.includes("unable to find image") ||
        details.includes("pull access denied")
    ) {
        if (pullingImages.has(image)) {
            return `Compiler image '${image}' is currently downloading. Please wait a moment and try again.`;
        }

        return `Compiler image '${image}' is not installed locally. Run: docker pull ${image}`;
    }

    if (
        details.includes("cannot connect to the docker daemon") ||
        details.includes("permission denied") ||
        details.includes("is the docker daemon running") ||
        details.includes("dockerdesktoplinuxengine")
    ) {
        return "Cannot connect to Docker Desktop from the compiler service. Ensure Docker Desktop is running and /var/run/docker.sock is mounted.";
    }

    if (error?.stderr?.trim()) {
        return `Docker error: ${error.stderr.trim()}`;
    }

    return "Local execution failed. Check Docker Desktop and the compiler images.";
}

export async function getCompilerHealth() {
    let dockerConnected = false;
    let dockerError = null;

    try {
        await dockerCommand(["info", "--format", "{{.ServerVersion}}"]);
        dockerConnected = true;
    } catch (error) {
        dockerError = getDockerErrorMessage(error, "");
    }

    const images = {};

    for (const [key, config] of Object.entries(languages)) {
        if (!dockerConnected) {
            images[key] = { image: config.image, available: false };
            continue;
        }

        try {
            await dockerCommand(["image", "inspect", config.image]);
            images[key] = { image: config.image, available: true };
        } catch {
            images[key] = { image: config.image, available: false };
        }
    }

    return {
        dockerConnected,
        ...(dockerError ? { dockerError } : {}),
        images
    };
}

function pullImage(image) {
    return new Promise((resolve, reject) => {
        const child = spawn("docker", ["pull", image], {
            shell: false,
            stdio: ["ignore", "ignore", "pipe"],
            windowsHide: true
        });

        const stderrChunks = [];
        child.stderr.on("data", (chunk) => {
            if (stderrChunks.length < 32) {
                stderrChunks.push(chunk);
            }
        });

        child.on("error", reject);
        child.on("close", (code) => {
            if (code === 0) {
                resolve();
            } else {
                reject(
                    new Error(
                        Buffer.concat(stderrChunks).toString("utf8").trim() ||
                            `docker pull exited with code ${code}`
                    )
                );
            }
        });
    });
}

export async function ensureCompilerImages() {
    try {
        await dockerCommand(["info", "--format", "{{.ServerVersion}}"]);
    } catch {
        return;
    }

    for (const config of Object.values(languages)) {
        try {
            await dockerCommand(["image", "inspect", config.image]);
        } catch {
            pullingImages.add(config.image);
            console.log(`Pulling missing compiler image: ${config.image}...`);

            try {
                await pullImage(config.image);
                console.log(`Compiler image ready: ${config.image}`);
            } catch (error) {
                console.warn(
                    `Failed to pull compiler image '${config.image}':`,
                    error.message
                );
            } finally {
                pullingImages.delete(config.image);
            }
        }
    }
}

// Execute Docker management commands
async function dockerCommand(args) {
    return execFileAsync("docker", args, {
        timeout: 15000,
        windowsHide: true,
        maxBuffer: MAX_OUTPUT
    });
}

// Start a Docker container and capture its output
function startContainer(containerName, payload) {
    return new Promise((resolve, reject) => {

        const child = spawn(
            "docker",
            ["start", "-ai", containerName],
            {
                shell: false,
                windowsHide: true
            }
        );

        const stdoutChunks = [];
        const stderrChunks = [];

        let outputSize = 0;

        let stoppedReason = null;

        // Stop execution if the time limit is exceeded
        const timer = setTimeout(() => {
            stoppedReason = "timeout";
            child.kill();
        }, EXECUTION_TIMEOUT);

        // Capture output while enforcing the output limit
        const collectOutput = (chunks, data) => {

            if (stoppedReason) {
                return;
            }

            const remaining = MAX_OUTPUT - outputSize;

            if (remaining > 0) {
                const allowed = data.subarray(0, remaining);

                chunks.push(allowed);

                outputSize += allowed.length;
            }

            if (data.length > remaining) {
                stoppedReason = "output-limit";
                child.kill();
            }
        };

        // Capture standard output
        child.stdout.on("data", (data) => {
            collectOutput(stdoutChunks, data);
        });

        // Capture standard error
        child.stderr.on("data", (data) => {
            collectOutput(stderrChunks, data);
        });

        // Handle Docker startup errors
        child.on("error", (error) => {
            clearTimeout(timer);
            reject(error);
        });

        // Handle completion
        child.on("close", (exitCode) => {

            clearTimeout(timer);

            resolve({
                exitCode,

                stdout: Buffer.concat(
                    stdoutChunks
                ).toString("utf8"),

                stderr: Buffer.concat(
                    stderrChunks
                ).toString("utf8"),

                stoppedReason
            });
        });

        // Handle closed input streams
        child.stdin.on("error", () => {});

        // Send source code and input to the container
        child.stdin.end(payload);
    });
}

// Create the result returned to the frontend
function createResult(
    status,
    statusId,
    output = "",
    stderr = "",
    compileOutput = "",
    message = ""
) {
    return {
        success: statusId === 3,
        status,
        statusId,
        output,
        stderr,
        compileOutput,
        message,
        time: null,
        memory: null
    };
}

// Compile and execute a program
export async function executeCode(language, code, input = "") {

    // Get the selected language configuration
    const config = languages[language];

    if (!config) {
        throw new Error("Unsupported programming language.");
    }

    // Generate a unique container name
    const containerName =
        `learnloop-runner-${randomUUID()}`;

    let containerCreated = false;

    // Convert source code and input to Base64
    const encodedCode = Buffer.from(
        code,
        "utf8"
    ).toString("base64");

    const encodedInput = Buffer.from(
        input,
        "utf8"
    ).toString("base64");

    // Send code and input through standard input
    const payload =
        `${encodedCode}\n${encodedInput}\n`;

    // Fixed container script
    // User code is never inserted into shell commands
    const script = `
        set -eu

        IFS= read -r SOURCE || exit 90
        IFS= read -r INPUT || exit 90

        printf '%s' "$SOURCE" |
            base64 -d > ${config.filename}

        printf '%s' "$INPUT" |
            base64 -d > input.txt

        compile() {
            result=0

            timeout -k 1s 15s "$@" \
                < /dev/null || result=$?

            case "$result" in
                0) return 0 ;;
                124|137) exit 22 ;;
                *) exit 20 ;;
            esac
        }

        run() {
            result=0

            timeout -k 1s 5s "$@" \
                < input.txt || result=$?

            case "$result" in
                0) return 0 ;;
                124|137) exit 22 ;;
                *) exit 21 ;;
            esac
        }

        ${config.compile}

        ${config.run}
    `;

    try {

        // Create a restricted execution container
        await dockerCommand([
            "create",

            "--name", containerName,

            "--interactive",

            "--init",

            "--pull", "never",

            "--network", "none",

            "--memory", "512m",

            "--memory-swap", "512m",

            "--cpus", "1",

            "--pids-limit", "64",

            "--cap-drop", "ALL",

            "--security-opt", "no-new-privileges",

            "--user", "65534:65534",

            "--read-only",

            "--log-driver", "none",

            "--tmpfs",
            "/work:rw,exec,nosuid,nodev,size=64m,mode=1777",

            "--tmpfs",
            "/tmp:rw,noexec,nosuid,nodev,size=64m,mode=1777",

            "--workdir", "/work",

            "--env", "HOME=/work",

            "--entrypoint", "/bin/sh",

            config.image,

            "-c",

            script
        ]);

        containerCreated = true;

        // Start execution and capture the results
        const result = await startContainer(
            containerName,
            payload
        );

        // Handle the overall execution timeout
        if (result.stoppedReason === "timeout") {
            return createResult(
                "Time Limit Exceeded",
                5,
                result.stdout,
                result.stderr,
                "",
                "The execution request exceeded its time limit."
            );
        }

        // Handle excessive output
        if (result.stoppedReason === "output-limit") {
            return createResult(
                "Output Limit Exceeded",
                null,
                result.stdout,
                result.stderr,
                "",
                "The program exceeded the 64 KiB output limit."
            );
        }

        // Retrieve the actual container exit status
        const inspection = await dockerCommand([
            "inspect",
            "--format",
            "{{.State.Status}} {{.State.ExitCode}}",
            containerName
        ]);

        const [state, exitCodeText] =
            inspection.stdout.trim().split(/\s+/);

        const exitCode = Number(exitCodeText);

        if (state !== "exited") {
            throw new Error(
                "The execution container did not finish correctly."
            );
        }

        // Successful execution
        if (exitCode === 0) {
            return createResult(
                "Accepted",
                3,
                result.stdout,
                result.stderr
            );
        }

        // Compilation error
        if (exitCode === 20) {
            return createResult(
                "Compilation Error",
                6,
                "",
                "",
                result.stdout + result.stderr,
                "The program could not be compiled."
            );
        }

        // Time or resource limit exceeded
        if (exitCode === 22 || exitCode === 137) {
            return createResult(
                "Time or Resource Limit Exceeded",
                5,
                result.stdout,
                result.stderr,
                "",
                "The program exceeded an execution limit."
            );
        }

        // Runtime error
        if (exitCode === 21) {
            return createResult(
                "Runtime Error",
                11,
                result.stdout,
                result.stderr,
                "",
                "The program terminated with an error."
            );
        }

        // Unexpected container error
        throw new Error(
            "The execution container failed unexpectedly."
        );

    } catch (error) {

        console.error(
            "Docker execution failed:",
            error.stderr || error.message
        );

        const executionError = new Error(
            getDockerErrorMessage(error, config.image)
        );

        executionError.statusCode = 503;

        throw executionError;

    } finally {

        // Always attempt to remove the execution container
        try {
            await dockerCommand([
                "rm",
                "-f",
                containerName
            ]);
        } catch (error) {
            if (containerCreated) {
                console.error(
                    "Container cleanup failed:",
                    containerName
                );
            }
        }
    }
}