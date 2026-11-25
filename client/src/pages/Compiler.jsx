import { useState, useEffect, useRef } from "react";

import {
  Code2,
  Play,
  Terminal,
  Keyboard,
  CheckCircle2,
  AlertCircle,
  WifiOff,
  Loader2,
  RotateCcw,
  Copy,
  Download,
  Trash2,
  Maximize,
  Minimize,
} from "lucide-react";

import Editor, { loader } from "@monaco-editor/react";
import * as monaco from "monaco-editor";
import EditorWorker from "monaco-editor/editor/editor.worker.js?worker";

import "./Compiler.css";

// Load Monaco locally, without a CDN
self.MonacoEnvironment = {
  getWorker() {
    return new EditorWorker();
  },
};

loader.config({ monaco });

// Separate compiler backend port
// Original LearnLoop backend remains on port 5000
const API_URL = "http://127.0.0.1:5001/api/compiler/run";

// Default source code templates
const templates = {
  java: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello, LearnLoop!");
    }
}`,

  cpp: `#include <iostream>
using namespace std;

int main() {
    cout << "Hello, LearnLoop!" << endl;
    return 0;
}`,

  python: `print("Hello, LearnLoop!")`,
};

// Source code filenames
const fileNames = {
  java: "Main.java",
  cpp: "main.cpp",
  python: "main.py",
};

// Programming language display names
const languageNames = {
  java: "Java",
  cpp: "C++",
  python: "Python",
};

// Supported programming languages
const languages = ["java", "cpp", "python"];

// Browser storage prefix
const STORAGE_PREFIX = "learnloop.compiler";

// Restrict a value between minimum and maximum
function clamp(value, minimum, maximum) {
  return Math.min(maximum, Math.max(minimum, value));
}

// Restore previously saved code and input
function loadWorkspace() {
  const workspace = {
    language: "java",

    codes: { ...templates },

    inputs: {
      java: "",
      cpp: "",
      python: "",
    },

    readError: false,
  };

  try {
    const savedLanguage = localStorage.getItem(
      `${STORAGE_PREFIX}.language`
    );

    if (languages.includes(savedLanguage)) {
      workspace.language = savedLanguage;
    }

    languages.forEach((language) => {
      const savedCode = localStorage.getItem(
        `${STORAGE_PREFIX}.code.${language}`
      );

      const savedInput = localStorage.getItem(
        `${STORAGE_PREFIX}.input.${language}`
      );

      if (savedCode !== null) {
        workspace.codes[language] = savedCode;
      }

      if (savedInput !== null) {
        workspace.inputs[language] = savedInput;
      }
    });

  } catch (error) {
    console.error(
      "Unable to restore compiler data:",
      error
    );

    workspace.readError = true;
  }

  return workspace;
}

// Reusable toolbar button
function ToolButton({
  icon: Icon,
  label,
  onClick,
  disabled = false,
  children,
}) {
  return (
    <button
      type="button"
      className="compiler-tool-button"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
    >
      <Icon size={16} />

      {children}
    </button>
  );
}

// Reusable draggable panel divider
function ResizeHandle({
  orientation,
  value,
  onChange,
  minimum,
  maximum,
  label,
}) {
  const isVertical = orientation === "vertical";

  // Start dragging
  const handlePointerDown = (event) => {
    if (event.button !== 0) return;

    event.currentTarget.setPointerCapture(
      event.pointerId
    );

    event.preventDefault();
  };

  // Resize while dragging
  const handlePointerMove = (event) => {
    if (
      !event.currentTarget.hasPointerCapture(
        event.pointerId
      )
    ) {
      return;
    }

    const container =
      event.currentTarget.parentElement;

    const rect =
      container.getBoundingClientRect();

    const styles =
      getComputedStyle(container);

    const paddingStart = parseFloat(
      isVertical
        ? styles.paddingLeft
        : styles.paddingTop
    ) || 0;

    const paddingEnd = parseFloat(
      isVertical
        ? styles.paddingRight
        : styles.paddingBottom
    ) || 0;

    const totalSize = isVertical
      ? rect.width
      : rect.height;

    const handleSize = isVertical
      ? event.currentTarget.offsetWidth
      : event.currentTarget.offsetHeight;

    const availableSize =
      totalSize -
      paddingStart -
      paddingEnd -
      handleSize;

    if (availableSize <= 0) return;

    const position = isVertical
      ? event.clientX - rect.left
      : event.clientY - rect.top;

    const percentage =
      (
        (position - paddingStart - handleSize / 2) /
        availableSize
      ) * 100;

    onChange(
      clamp(percentage, minimum, maximum)
    );
  };

  // Support keyboard resizing
  const handleKeyDown = (event) => {
    let nextValue = value;

    if (
      (isVertical && event.key === "ArrowLeft") ||
      (!isVertical && event.key === "ArrowUp")
    ) {
      nextValue -= 2;

    } else if (
      (isVertical && event.key === "ArrowRight") ||
      (!isVertical && event.key === "ArrowDown")
    ) {
      nextValue += 2;

    } else if (event.key === "Home") {
      nextValue = minimum;

    } else if (event.key === "End") {
      nextValue = maximum;

    } else {
      return;
    }

    event.preventDefault();

    onChange(
      clamp(nextValue, minimum, maximum)
    );
  };

  return (
    <div
      className={`compiler-resizer compiler-resizer-${orientation}`}
      role="separator"
      tabIndex={0}
      aria-label={label}
      aria-orientation={orientation}
      aria-valuemin={minimum}
      aria-valuemax={maximum}
      aria-valuenow={Math.round(value)}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onKeyDown={handleKeyDown}
      onDoubleClick={() => onChange(50)}
      title="Drag to resize. Double-click to reset."
    >
      <div className="compiler-resizer-grip" />
    </div>
  );
}

function Compiler() {

  // Restore saved workspace
  const [workspace, setWorkspace] =
    useState(loadWorkspace);

  // Track internet connectivity
  const [isOnline, setIsOnline] =
    useState(navigator.onLine);

  // Auto-save state
  const [hasSaved, setHasSaved] =
    useState(false);

  const [saveErrors, setSaveErrors] =
    useState({});

  // Program execution state
  const [isRunning, setIsRunning] =
    useState(false);

  // Resizable panel dimensions
  const [editorSplit, setEditorSplit] =
    useState(50);

  const [inputSplit, setInputSplit] =
    useState(50);

  // Fullscreen state
  const [isFullscreen, setIsFullscreen] =
    useState(false);

  // Notification state
  const [notification, setNotification] =
    useState(null);

  // Separate execution results for each language
  const [results, setResults] = useState({
    java: null,
    cpp: null,
    python: null,
  });

  // References
  const runningRef = useRef(false);

  const pageRef = useRef(null);

  const notificationTimer = useRef(null);

  const {
    language,
    codes,
    inputs,
    readError,
  } = workspace;

  const result = results[language];

  // Display temporary notification
  const showNotification = (
    message,
    type = "success"
  ) => {
    clearTimeout(notificationTimer.current);

    setNotification({
      message,
      type,
    });

    notificationTimer.current = setTimeout(() => {
      setNotification(null);
    }, 3000);
  };

  // Detect internet connectivity changes
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
    };

    const handleOffline = () => {
      setIsOnline(false);
    };

    window.addEventListener(
      "online",
      handleOnline
    );

    window.addEventListener(
      "offline",
      handleOffline
    );

    return () => {
      window.removeEventListener(
        "online",
        handleOnline
      );

      window.removeEventListener(
        "offline",
        handleOffline
      );
    };
  }, []);

  // Detect fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(
        document.fullscreenElement === pageRef.current
      );
    };

    document.addEventListener(
      "fullscreenchange",
      handleFullscreenChange
    );

    return () => {
      document.removeEventListener(
        "fullscreenchange",
        handleFullscreenChange
      );
    };
  }, []);

  // Clean up notification timer
  useEffect(() => {
    return () => {
      clearTimeout(notificationTimer.current);
    };
  }, []);

  // Save data immediately to browser storage
  const saveLocally = (key, value) => {
    try {
      localStorage.setItem(key, value);

      setHasSaved(true);

      setSaveErrors((previous) => {
        const updated = { ...previous };

        delete updated[key];

        return updated;
      });

      return true;

    } catch (error) {
      console.error(
        "Unable to save compiler data:",
        error
      );

      setSaveErrors((previous) => ({
        ...previous,
        [key]: true,
      }));

      return false;
    }
  };

  // Change programming language
  const handleLanguageChange = (event) => {
    const selectedLanguage = event.target.value;

    if (!languages.includes(selectedLanguage)) {
      return;
    }

    setWorkspace((previous) => ({
      ...previous,
      language: selectedLanguage,
    }));

    saveLocally(
      `${STORAGE_PREFIX}.language`,
      selectedLanguage
    );
  };

  // Update and automatically save source code
  const handleCodeChange = (value) => {
    const updatedCode = value ?? "";

    setWorkspace((previous) => ({
      ...previous,

      codes: {
        ...previous.codes,
        [language]: updatedCode,
      },
    }));

    return saveLocally(
      `${STORAGE_PREFIX}.code.${language}`,
      updatedCode
    );
  };

  // Update and save custom input
  const updateInput = (updatedInput) => {
    setWorkspace((previous) => ({
      ...previous,

      inputs: {
        ...previous.inputs,
        [language]: updatedInput,
      },
    }));

    return saveLocally(
      `${STORAGE_PREFIX}.input.${language}`,
      updatedInput
    );
  };

  const handleInputChange = (event) => {
    updateInput(event.target.value);
  };

  // Reset source code
  const handleResetCode = () => {
    if (
      !window.confirm(
        "Reset your current code to the default template? Your existing draft will be replaced."
      )
    ) {
      return;
    }

    const saved = handleCodeChange(
      templates[language]
    );

    showNotification(
      saved
        ? "Code reset successfully"
        : "Code reset, but local saving failed",
      saved ? "success" : "error"
    );
  };

  // Copy complete source code
  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(
        codes[language]
      );

      showNotification(
        "Code copied to clipboard"
      );

    } catch (error) {
      console.error(
        "Unable to copy code:",
        error
      );

      showNotification(
        "Unable to copy code",
        "error"
      );
    }
  };

  // Download source code
  const handleDownloadCode = () => {
    let url;

    try {
      const blob = new Blob(
        [codes[language]],
        {
          type: "text/plain;charset=utf-8",
        }
      );

      url = URL.createObjectURL(blob);

      const link = document.createElement("a");

      link.href = url;

      link.download = fileNames[language];

      document.body.appendChild(link);

      link.click();

      link.remove();

      showNotification(
        `Download requested: ${fileNames[language]}`
      );

    } catch (error) {
      console.error(
        "Unable to download code:",
        error
      );

      showNotification(
        "Unable to download code",
        "error"
      );

    } finally {
      if (url) {
        setTimeout(() => {
          URL.revokeObjectURL(url);
        }, 1000);
      }
    }
  };

  // Clear custom input
  const handleClearInput = () => {
    const saved = updateInput("");

    showNotification(
      saved
        ? "Custom input cleared"
        : "Input cleared, but local saving failed",
      saved ? "success" : "error"
    );
  };

  // Clear previous execution results
  const handleClearOutput = () => {
    setResults((previous) => ({
      ...previous,
      [language]: null,
    }));

    showNotification("Output cleared");
  };

  // Enter or exit fullscreen
  const handleFullscreen = async () => {
    try {
      if (
        document.fullscreenElement === pageRef.current
      ) {
        await document.exitFullscreen();

      } else if (!document.fullscreenElement) {
        await pageRef.current.requestFullscreen();
      }

    } catch (error) {
      console.error(
        "Fullscreen error:",
        error
      );

      showNotification(
        "Fullscreen mode is unavailable",
        "error"
      );
    }
  };

  // Compile and execute source code
  const handleRunCode = async () => {

    // Prevent simultaneous requests
    if (runningRef.current) return;

    const submittedLanguage = language;

    const submittedCode = codes[language];

    const submittedInput = inputs[language];

    // Update the execution result
    const updateResult = (executionResult) => {
      setResults((previous) => ({
        ...previous,
        [submittedLanguage]: executionResult,
      }));
    };

    // Validate empty code
    if (!submittedCode.trim()) {
      updateResult({
        success: false,

        status: "Empty Code",

        message:
          "Please write some code before running.",
      });

      return;
    }

    // Validate source code size
    if (submittedCode.length > 50000) {
      updateResult({
        success: false,

        status: "Code Limit Exceeded",

        message:
          "Source code exceeds the allowed size.",
      });

      return;
    }

    // Validate custom input size
    if (submittedInput.length > 10000) {
      updateResult({
        success: false,

        status: "Input Limit Exceeded",

        message:
          "Custom input exceeds the allowed size.",
      });

      return;
    }

    // Save before execution
    saveLocally(
      `${STORAGE_PREFIX}.code.${submittedLanguage}`,
      submittedCode
    );

    saveLocally(
      `${STORAGE_PREFIX}.input.${submittedLanguage}`,
      submittedInput
    );

    runningRef.current = true;

    setIsRunning(true);

    updateResult(null);

    try {

      // Send source code to the compiler backend on port 5001
      const response = await fetch(API_URL, {

        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          language: submittedLanguage,
          code: submittedCode,
          input: submittedInput,
        }),

        signal: AbortSignal.timeout(90000),

      });

      const data = await response.json();

      // Handle unsuccessful HTTP requests
      if (!response.ok) {
        updateResult({
          success: false,

          status: "Request Failed",

          message:
            data.message ||
            `Server returned HTTP ${response.status}.`,
        });

        return;
      }

      // Store the execution result
      updateResult(data);

    } catch (error) {
      console.error(
        "Program execution failed:",
        error
      );

      // Handle request timeout
      if (
        error.name === "TimeoutError" ||
        error.name === "AbortError"
      ) {
        updateResult({
          success: false,

          status: "Request Timeout",

          message:
            "The compiler did not respond in time. Please try again.",
        });

      } else {

        // Handle connection failure
        updateResult({
          success: false,

          status: "Connection Error",

          message:
            "Unable to connect to the compiler backend. Make sure Docker Desktop and the local compiler server are running on port 5001.",
        });
      }

    } finally {
      runningRef.current = false;

      setIsRunning(false);
    }
  };

  // Ctrl + Enter or Command + Enter executes code
  useEffect(() => {
    const handleShortcut = (event) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.key === "Enter"
      ) {
        event.preventDefault();

        event.stopPropagation();

        if (!event.repeat) {
          handleRunCode();
        }
      }
    };

    window.addEventListener(
      "keydown",
      handleShortcut,
      true
    );

    return () => {
      window.removeEventListener(
        "keydown",
        handleShortcut,
        true
      );
    };
  });

  // Determine whether browser storage has failed
  const hasStorageError =
    readError ||
    Object.keys(saveErrors).length > 0;

  // Determine auto-save status message
  const saveMessage = hasStorageError
    ? "Storage error — some code may not be saved"
    : !isOnline
      ? "Offline — local auto-save enabled"
      : hasSaved
        ? "All changes saved locally"
        : "Auto-save enabled";

  return (
    <div
      className="compiler-page"
      ref={pageRef}
    >

      {/* HEADER */}
      <header className="compiler-header">

        <h1 className="compiler-brand">
          LearnLoop.
        </h1>

        <span className="compiler-title">
          Coding Compiler
        </span>

        {/* CONNECTION STATUS */}
        <div
          className={`compiler-connection ${
            isOnline
              ? "compiler-online"
              : "compiler-offline"
          }`}
        >
          {isOnline ? (
            <span className="compiler-connection-dot" />
          ) : (
            <WifiOff size={14} />
          )}

          <span>
            {isOnline ? "Online" : "Offline"}
          </span>
        </div>

        {/* FULLSCREEN BUTTON */}
        <ToolButton
          icon={isFullscreen ? Minimize : Maximize}
          label={
            isFullscreen
              ? "Exit fullscreen"
              : "Enter fullscreen"
          }
          onClick={handleFullscreen}
        />

      </header>

      {/* NOTIFICATION */}
      {notification && (
        <div
          role="status"
          className={`compiler-notification ${
            notification.type === "error"
              ? "compiler-notification-error"
              : ""
          }`}
        >
          {notification.type === "error" ? (
            <AlertCircle size={18} />
          ) : (
            <CheckCircle2 size={18} />
          )}

          <span>{notification.message}</span>
        </div>
      )}

      {/* MAIN WORKSPACE */}
      <main
        className="compiler-workspace"
        style={{
          "--compiler-editor-fr": `${editorSplit}fr`,

          "--compiler-right-fr": `${100 - editorSplit}fr`,
        }}
      >

        {/* LEFT SIDE - CODE EDITOR */}
        <section className="compiler-panel">

          {/* CODE EDITOR TOOLBAR */}
          <div className="compiler-toolbar">

            <div className="compiler-panel-title">
              <Code2 size={18} />

              <span>Code Editor</span>
            </div>

            <div className="compiler-actions">

              {/* RESET CODE BUTTON */}
              <ToolButton
                icon={RotateCcw}
                label="Reset code"
                onClick={handleResetCode}
                disabled={isRunning}
              />

              {/* COPY CODE BUTTON */}
              <ToolButton
                icon={Copy}
                label="Copy code"
                onClick={handleCopyCode}
              />

              {/* DOWNLOAD CODE BUTTON */}
              <ToolButton
                icon={Download}
                label="Download source code"
                onClick={handleDownloadCode}
              />

              {/* LANGUAGE DROPDOWN */}
              <select
                className="compiler-language"
                aria-label="Programming language"
                value={language}
                onChange={handleLanguageChange}
                disabled={isRunning}
              >
                <option value="java">
                  Java
                </option>

                <option value="cpp">
                  C++
                </option>

                <option value="python">
                  Python
                </option>
              </select>

              {/* RUN BUTTON */}
              <button
                type="button"
                className="compiler-run-button"
                onClick={handleRunCode}
                disabled={isRunning}
                title="Run code (Ctrl + Enter)"
              >
                {isRunning ? (
                  <Loader2
                    size={16}
                    className="compiler-spinner"
                  />
                ) : (
                  <Play size={16} />
                )}

                {isRunning ? "Running..." : "Run"}
              </button>

            </div>

          </div>

          {/* MONACO CODE EDITOR */}
          <div className="compiler-monaco">

            <Editor
              height="100%"

              width="100%"

              language={language}

              path={fileNames[language]}

              value={codes[language]}

              theme="vs-dark"

              onChange={handleCodeChange}

              saveViewState={true}

              loading={
                <div className="compiler-editor-loading">
                  Loading editor...
                </div>
              }

              options={{
                ariaLabel: "Code editor",

                automaticLayout: true,

                fontSize: 15,

                fontFamily: "Consolas, monospace",

                lineNumbers: "on",

                lineHeight: 24,

                minimap: {
                  enabled: false,
                },

                scrollBeyondLastLine: false,

                tabSize: 4,

                insertSpaces: true,

                autoIndent: "full",

                autoClosingBrackets: "always",

                autoClosingQuotes: "always",

                bracketPairColorization: {
                  enabled: true,
                },

                formatOnPaste: true,

                formatOnType: true,

                folding: true,

                wordWrap: "off",

                quickSuggestions: true,

                suggestOnTriggerCharacters: true,

                acceptSuggestionOnEnter: "on",

                renderLineHighlight: "line",

                cursorBlinking: "smooth",

                cursorSmoothCaretAnimation: "on",

                smoothScrolling: true,

                mouseWheelZoom: true,

                padding: {
                  top: 16,
                  bottom: 16,
                },
              }}
            />

          </div>

          {/* AUTO-SAVE STATUS BAR */}
          <div className="compiler-statusbar">

            <div
              role="status"
              className={`compiler-save-status ${
                hasStorageError
                  ? "compiler-save-error"
                  : ""
              }`}
            >
              {hasStorageError ? (
                <AlertCircle size={14} />
              ) : (
                <CheckCircle2 size={14} />
              )}

              <span>{saveMessage}</span>
            </div>

            <span className="compiler-status-language">
              {fileNames[language]}
            </span>

          </div>

        </section>

        {/* VERTICAL RESIZE HANDLE */}
        <ResizeHandle
          orientation="vertical"
          value={editorSplit}
          onChange={setEditorSplit}
          minimum={30}
          maximum={75}
          label="Resize code editor width"
        />

        {/* RIGHT SIDE */}
        <div
          className="compiler-right"
          style={{
            "--compiler-input-fr": `${inputSplit}fr`,

            "--compiler-output-fr": `${100 - inputSplit}fr`,
          }}
        >

          {/* CUSTOM INPUT PANEL */}
          <section className="compiler-panel">

            <div className="compiler-toolbar">

              <div className="compiler-panel-title">
                <Keyboard size={18} />

                <span>Custom Input</span>
              </div>

              {/* CLEAR INPUT BUTTON */}
              <ToolButton
                icon={Trash2}
                label="Clear input"
                onClick={handleClearInput}
                disabled={isRunning || !inputs[language]}
              >
                <span>Clear</span>
              </ToolButton>

            </div>

            <textarea
              className="compiler-input"
              aria-label="Custom input"
              value={inputs[language]}
              onChange={handleInputChange}
              spellCheck={false}
              placeholder="Enter your program input here..."
            />

          </section>

          {/* HORIZONTAL RESIZE HANDLE */}
          <ResizeHandle
            orientation="horizontal"
            value={inputSplit}
            onChange={setInputSplit}
            minimum={25}
            maximum={75}
            label="Resize custom input height"
          />

          {/* OUTPUT PANEL */}
          <section className="compiler-panel">

            <div className="compiler-toolbar">

              <div className="compiler-panel-title">
                <Terminal size={18} />

                <span>Output</span>
              </div>

              <div className="compiler-actions">

                <span className="compiler-output-language">
                  {languageNames[language]}
                </span>

                {/* CLEAR OUTPUT BUTTON */}
                <ToolButton
                  icon={Trash2}
                  label="Clear output"
                  onClick={handleClearOutput}
                  disabled={isRunning || !result}
                >
                  <span>Clear</span>
                </ToolButton>

              </div>

            </div>

            {/* EXECUTION RESULTS */}
            <div
              className="compiler-output"
              aria-live="polite"
              aria-busy={isRunning}
            >

              {isRunning ? (

                /* EXECUTION LOADING STATE */
                <div className="compiler-running-state">

                  <Loader2
                    size={25}
                    className="compiler-spinner"
                  />

                  <p>Executing your program...</p>

                  <span>
                    Please wait for the execution result.
                  </span>

                </div>

              ) : result ? (

                <>

                  {/* EXECUTION STATUS */}
                  <div
                    className={`compiler-execution-status ${
                      result.success
                        ? "compiler-execution-success"
                        : "compiler-execution-error"
                    }`}
                  >
                    {result.success ? (
                      <CheckCircle2 size={18} />
                    ) : (
                      <AlertCircle size={18} />
                    )}

                    <span>
                      {result.status ||
                        (result.success
                          ? "Accepted"
                          : "Execution Failed")}
                    </span>
                  </div>

                  {/* STANDARD OUTPUT */}
                  {result.output && (
                    <div className="compiler-result-section">

                      <span className="compiler-result-label">
                        Standard Output
                      </span>

                      <pre className="compiler-result-text">
                        {result.output}
                      </pre>

                    </div>
                  )}

                  {/* COMPILATION ERRORS */}
                  {result.compileOutput && (
                    <div className="compiler-result-section">

                      <span className="compiler-error-label">
                        Compilation Details
                      </span>

                      <pre className="compiler-error-text">
                        {result.compileOutput}
                      </pre>

                    </div>
                  )}

                  {/* RUNTIME ERRORS */}
                  {result.stderr && (
                    <div className="compiler-result-section">

                      <span className="compiler-error-label">
                        Standard Error
                      </span>

                      <pre className="compiler-error-text">
                        {result.stderr}
                      </pre>

                    </div>
                  )}

                  {/* ADDITIONAL MESSAGE */}
                  {result.message && (
                    <div className="compiler-result-message">
                      {result.message}
                    </div>
                  )}

                  {/* SUCCESSFUL PROGRAM WITHOUT OUTPUT */}
                  {result.success && !result.output && (
                    <div className="compiler-output-placeholder">
                      Program completed without standard output.
                    </div>
                  )}

                </>

              ) : (

                <div className="compiler-output-placeholder">
                  Program output will appear here...
                </div>

              )}

            </div>

          </section>

        </div>

      </main>

    </div>
  );
}

export default Compiler;