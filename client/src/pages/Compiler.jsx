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
import { motion } from "motion/react";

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
      className="min-w-[34px] min-h-[34px] max-[400px]:min-w-[30px] max-[400px]:min-h-[30px] inline-flex items-center justify-center gap-[6px] py-[7px] px-[9px] max-[400px]:p-[5px] m-0 bg-white text-zinc-700 border border-zinc-200 rounded-[6px] text-[12px] font-medium cursor-pointer transition-colors duration-150 ease-in-out hover:not-disabled:bg-zinc-100 hover:not-disabled:text-zinc-950 hover:not-disabled:border-zinc-300 active:not-disabled:bg-zinc-200 disabled:opacity-40 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-zinc-950 focus-visible:outline-offset-[-2px]"
      title={label}
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
    >
      <Icon size={16} className="shrink-0" />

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
      className={`group relative flex items-center justify-center bg-transparent rounded-[4px] touch-none select-none transition-colors duration-150 ease-in-out hover:bg-zinc-200 active:bg-zinc-200 focus-visible:outline-2 focus-visible:outline-zinc-950 focus-visible:outline-offset-[-2px] max-[768px]:hidden ${
        isVertical
          ? "w-2 h-full cursor-col-resize"
          : "w-full h-2 cursor-row-resize"
      }`}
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
      <div
        className={`bg-zinc-300 rounded-[4px] pointer-events-none transition-colors duration-150 ease-in-out group-hover:bg-zinc-950 group-active:bg-zinc-950 group-focus-visible:bg-zinc-950 ${
          isVertical ? "w-[3px] h-10" : "w-10 h-[3px]"
        }`}
      />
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

  const panelClass =
    "min-w-0 min-h-0 flex flex-col bg-white border border-zinc-200 rounded-[10px] overflow-hidden shadow-2xs";
  const toolbarClass =
    "min-h-[52px] shrink-0 flex items-center justify-between flex-wrap gap-[10px] max-[400px]:gap-2 py-[10px] px-[14px] max-[400px]:p-[10px] bg-zinc-50 border-b border-zinc-200";
  const panelTitleClass =
    "flex items-center gap-2 text-[14px] max-[400px]:text-[12px] font-semibold text-zinc-900";
  const actionsClass = "flex items-center flex-wrap gap-2 max-[400px]:gap-[6px]";
  const errorLabelClass =
    "block mb-2 text-red-600 font-sans text-[12px] font-semibold";
  const errorTextClass =
    "m-0 p-3 bg-red-50 border border-red-200 rounded-[6px] text-red-700 font-[Consolas,'Courier_New',monospace] text-[13px] leading-[1.6] whitespace-pre-wrap [overflow-wrap:anywhere]";

  return (
    <div
      className="box-border relative w-full h-dvh min-h-[420px] flex flex-col bg-amber-100/40 text-zinc-950 font-sans [&:fullscreen]:w-full [&:fullscreen]:h-full [&:fullscreen]:bg-amber-100/40 max-[768px]:h-auto max-[768px]:min-h-dvh max-[768px]:[&:fullscreen]:overflow-y-auto"
      ref={pageRef}
    >

      {/* HEADER */}
      <header className="h-16 shrink-0 flex items-center gap-6 max-[768px]:gap-4 max-[400px]:gap-[10px] px-6 max-[768px]:px-4 bg-white border-b border-zinc-200">

        <h1 className="m-0 text-[26px] max-[768px]:text-[22px] font-bold leading-[1.2] tracking-[-1px] text-zinc-950">
          LearnLoop.
        </h1>

        <span className="text-[14px] text-zinc-500 max-[400px]:hidden">
          Coding Compiler
        </span>

        {/* CONNECTION STATUS */}
        <div
          className={`flex items-center gap-[7px] ml-auto text-[12px] max-[768px]:text-[11px] font-medium ${
            isOnline
              ? "text-emerald-600"
              : "text-amber-600"
          }`}
        >
          {isOnline ? (
            <span className="w-[7px] h-[7px] rounded-full bg-emerald-500" />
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
        <motion.div
          role="status"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2, ease: "easeOut" }}
          className={`absolute top-[76px] right-5 z-[1000] flex items-center gap-[10px] max-w-[calc(100%-40px)] py-[13px] px-[18px] border rounded-[8px] shadow-[0_8px_24px_rgba(15,23,42,0.12)] text-[13px] font-medium pointer-events-none ${
            notification.type === "error"
              ? "bg-red-50 text-red-700 border-red-200"
              : "bg-emerald-50 text-emerald-700 border-emerald-200"
          }`}
        >
          {notification.type === "error" ? (
            <AlertCircle size={18} className="shrink-0" />
          ) : (
            <CheckCircle2 size={18} className="shrink-0" />
          )}

          <span>{notification.message}</span>
        </motion.div>
      )}

      {/* MAIN WORKSPACE */}
      <main
        className="flex-1 min-h-0 grid grid-cols-[minmax(0,var(--compiler-editor-fr,50fr))_8px_minmax(0,var(--compiler-right-fr,50fr))] max-[768px]:grid-cols-[minmax(0,1fr)] gap-0 max-[768px]:gap-2 p-2"
        style={{
          "--compiler-editor-fr": `${editorSplit}fr`,

          "--compiler-right-fr": `${100 - editorSplit}fr`,
        }}
      >

        {/* LEFT SIDE - CODE EDITOR */}
        <section className={`${panelClass} max-[768px]:h-[500px]`}>

          {/* CODE EDITOR TOOLBAR */}
          <div className={toolbarClass}>

            <div className={panelTitleClass}>
              <Code2 size={18} className="text-zinc-500" />

              <span>Code Editor</span>
            </div>

            <div className={actionsClass}>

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
                className="min-w-[100px] max-[400px]:min-w-[80px] py-[7px] px-3 max-[400px]:py-[6px] max-[400px]:px-2 bg-white text-zinc-900 border border-zinc-200 rounded-[6px] text-[13px] cursor-pointer hover:not-disabled:bg-zinc-50 focus:outline-none focus:border-zinc-950 disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-zinc-950 focus-visible:outline-offset-[-2px]"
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
                className="min-w-[85px] max-[400px]:min-w-[65px] flex items-center justify-center gap-[7px] py-2 px-4 max-[400px]:py-[7px] max-[400px]:px-3 bg-emerald-600 text-white border-none rounded-[6px] text-[13px] font-semibold cursor-pointer transition-colors duration-200 ease-in-out hover:not-disabled:bg-emerald-700 active:not-disabled:bg-emerald-800 disabled:opacity-70 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-zinc-950 focus-visible:outline-offset-[-2px]"
                onClick={handleRunCode}
                disabled={isRunning}
                title="Run code (Ctrl + Enter)"
              >
                {isRunning ? (
                  <Loader2
                    size={16}
                    className="animate-spin motion-reduce:animate-none"
                  />
                ) : (
                  <Play size={16} />
                )}

                {isRunning ? "Running..." : "Run"}
              </button>

            </div>

          </div>

          {/* MONACO CODE EDITOR */}
          <div className="flex-1 w-full min-w-0 min-h-0 overflow-hidden bg-white">

            <Editor
              height="100%"

              width="100%"

              language={language}

              path={fileNames[language]}

              value={codes[language]}

              theme="light"

              onChange={handleCodeChange}

              saveViewState={true}

              loading={
                <div className="flex items-center justify-center h-full w-full text-zinc-500 text-[14px] bg-white">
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
          <div className="min-h-[34px] shrink-0 flex items-center justify-between flex-wrap gap-2 py-[6px] px-[14px] bg-zinc-50 border-t border-zinc-200">

            <div
              role="status"
              className={`flex items-center gap-[7px] text-[12px] max-[400px]:text-[10px] font-medium ${
                hasStorageError
                  ? "text-red-600"
                  : "text-emerald-600"
              }`}
            >
              {hasStorageError ? (
                <AlertCircle size={14} />
              ) : (
                <CheckCircle2 size={14} />
              )}

              <span>{saveMessage}</span>
            </div>

            <span className="text-zinc-500 font-[Consolas,monospace] text-[12px] max-[400px]:text-[10px]">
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
          className="min-w-0 min-h-0 grid grid-rows-[minmax(0,var(--compiler-input-fr,50fr))_8px_minmax(0,var(--compiler-output-fr,50fr))] max-[768px]:grid-rows-[250px_300px] gap-0 max-[768px]:gap-2"
          style={{
            "--compiler-input-fr": `${inputSplit}fr`,

            "--compiler-output-fr": `${100 - inputSplit}fr`,
          }}
        >

          {/* CUSTOM INPUT PANEL */}
          <section className={panelClass}>

            <div className={toolbarClass}>

              <div className={panelTitleClass}>
                <Keyboard size={18} className="text-zinc-500" />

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
              className="flex-1 block w-full min-h-0 p-[18px] m-0 bg-white text-zinc-900 border-none outline-none resize-none font-[Consolas,'Courier_New',monospace] text-[15px] leading-[1.6] [tab-size:4] overflow-auto placeholder:text-zinc-400 focus-visible:outline-2 focus-visible:outline-zinc-950 focus-visible:outline-offset-[-2px] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-track]:bg-zinc-50 [&::-webkit-scrollbar-thumb]:bg-zinc-300 [&::-webkit-scrollbar-thumb]:rounded-[4px] [&::-webkit-scrollbar-thumb:hover]:bg-zinc-400"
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
          <section className={panelClass}>

            <div className={toolbarClass}>

              <div className={panelTitleClass}>
                <Terminal size={18} className="text-zinc-500" />

                <span>Output</span>
              </div>

              <div className={actionsClass}>

                <span className="text-zinc-500 text-[12px] font-medium">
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
              className="flex-1 min-h-0 m-0 p-4 bg-white text-zinc-900 font-[Consolas,'Courier_New',monospace] text-[14px] leading-[1.6] overflow-auto [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-track]:bg-zinc-50 [&::-webkit-scrollbar-thumb]:bg-zinc-300 [&::-webkit-scrollbar-thumb]:rounded-[4px] [&::-webkit-scrollbar-thumb:hover]:bg-zinc-400"
              aria-live="polite"
              aria-busy={isRunning}
            >

              {isRunning ? (

                /* EXECUTION LOADING STATE */
                <div className="min-h-[140px] h-full flex flex-col items-center justify-center gap-3 text-center font-sans text-emerald-600">

                  <Loader2
                    size={25}
                    className="animate-spin motion-reduce:animate-none"
                  />

                  <p className="m-0 text-[14px] font-semibold text-zinc-900">
                    Executing your program...
                  </p>

                  <span className="text-zinc-500 text-[12px]">
                    Please wait for the execution result.
                  </span>

                </div>

              ) : result ? (

                <>

                  {/* EXECUTION STATUS */}
                  <div
                    className={`flex items-center gap-[10px] py-3 px-[14px] mb-4 rounded-[6px] font-sans text-[14px] max-[400px]:text-[12px] font-semibold [overflow-wrap:anywhere] ${
                      result.success
                        ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        : "bg-red-50 text-red-700 border border-red-200"
                    }`}
                  >
                    {result.success ? (
                      <CheckCircle2 size={18} className="shrink-0" />
                    ) : (
                      <AlertCircle size={18} className="shrink-0" />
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
                    <div className="mb-4">

                      <span className="block mb-2 text-zinc-500 font-sans text-[12px] font-semibold">
                        Standard Output
                      </span>

                      <pre className="m-0 p-3 bg-zinc-50 border border-zinc-200 rounded-[6px] text-zinc-900 font-[Consolas,'Courier_New',monospace] text-[14px] leading-[1.6] whitespace-pre-wrap [overflow-wrap:anywhere]">
                        {result.output}
                      </pre>

                    </div>
                  )}

                  {/* COMPILATION ERRORS */}
                  {result.compileOutput && (
                    <div className="mb-4">

                      <span className={errorLabelClass}>
                        Compilation Details
                      </span>

                      <pre className={errorTextClass}>
                        {result.compileOutput}
                      </pre>

                    </div>
                  )}

                  {/* RUNTIME ERRORS */}
                  {result.stderr && (
                    <div className="mb-4">

                      <span className={errorLabelClass}>
                        Standard Error
                      </span>

                      <pre className={errorTextClass}>
                        {result.stderr}
                      </pre>

                    </div>
                  )}

                  {/* ADDITIONAL MESSAGE */}
                  {result.message && (
                    <div className="mt-3 text-zinc-600 text-[13px] leading-[1.6] whitespace-pre-wrap [overflow-wrap:anywhere]">
                      {result.message}
                    </div>
                  )}

                  {/* SUCCESSFUL PROGRAM WITHOUT OUTPUT */}
                  {result.success && !result.output && (
                    <div className="text-zinc-500 text-[14px] whitespace-pre-wrap">
                      Program completed without standard output.
                    </div>
                  )}

                </>

              ) : (

                <div className="text-zinc-400 text-[14px] whitespace-pre-wrap">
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
