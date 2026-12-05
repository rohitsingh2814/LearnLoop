import { api } from "../services/api";

export async function loadMcqs(category) {
  const response = await api.get("/api/mcqs", {
    params: category ? { category } : undefined,
  });
  const questions = response.data?.questions;

  if (
    !Array.isArray(questions) ||
    questions.some(
      (question) => !question?.question || !Array.isArray(question.options)
    )
  ) {
    throw new Error("The practice questions could not be loaded.");
  }

  return questions;
}

export async function readProgress() {
  try {
    const response = await api.get("/api/mcqs/progress");
    return response.data?.progress || null;
  } catch {
    return null;
  }
}

export async function saveProgress(progress) {
  try {
    await api.put("/api/mcqs/progress", progress);
  } catch (error) {
    console.error("Unable to save quiz progress:", error);
  }
}

export async function clearProgress() {
  try {
    await api.delete("/api/mcqs/progress");
  } catch (error) {
    console.error("Unable to clear quiz progress:", error);
  }
}

export async function readScores() {
  try {
    const response = await api.get("/api/mcqs/attempts");
    return Array.isArray(response.data?.scores) ? response.data.scores : [];
  } catch {
    return [];
  }
}

export async function saveScore(attempt) {
  const response = await api.post("/api/mcqs/attempts", attempt);
  return response.data;
}
