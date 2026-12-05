const PROGRESS_KEY = "learnloop-mcq-progress";
const SCORES_KEY = "learnloop-mcq-scores";

export async function loadMcqs() {
  const response = await fetch("/placement_mcqs_200.json");

  if (!response.ok) {
    throw new Error("The practice questions could not be loaded.");
  }

  const questions = await response.json();

  if (!Array.isArray(questions) || questions.some((question) => !question?.question || !Array.isArray(question.options))) {
    throw new Error("The practice question file has an invalid format.");
  }

  return questions;
}

export function readProgress() {
  try {
    return JSON.parse(localStorage.getItem(PROGRESS_KEY)) || null;
  } catch {
    return null;
  }
}

export function saveProgress(progress) {
  localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
}

export function clearProgress() {
  localStorage.removeItem(PROGRESS_KEY);
}

export function readScores() {
  try {
    return JSON.parse(localStorage.getItem(SCORES_KEY)) || [];
  } catch {
    return [];
  }
}

export function saveScore(score) {
  const scores = readScores();
  localStorage.setItem(SCORES_KEY, JSON.stringify([score, ...scores].slice(0, 10)));
}
