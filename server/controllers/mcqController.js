import Mcq from "../models/Mcq.js";
import QuizProgress from "../models/QuizProgress.js";
import TestAttempt from "../models/TestAttempt.js";
import { broadcastEvent } from "../services/realtimeService.js";
import { recordUserActivity } from "../services/userStatsService.js";

export const getMcqs = async (req, res) => {
  try {
    const { category, company } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (company) filter.company = company;

    const [docs, categoryCounts] = await Promise.all([
      Mcq.find(filter).sort({ questionId: 1 }).lean(),
      Mcq.aggregate([
        ...(company ? [{ $match: { company } }] : []),
        { $group: { _id: "$category", count: { $sum: 1 } } },
        { $sort: { _id: 1 } }
      ])
    ]);

    const questions = docs.map((item) => ({
      id: item.questionId,
      category: item.category,
      company: item.company || null,
      question: item.question,
      options: item.options,
      answer: item.answer,
      answerText: item.answerText
    }));

    const categories = categoryCounts.map((entry) => ({
      category: entry._id,
      count: entry.count
    }));

    return res.status(200).json({
      success: true,
      totalCount: questions.length,
      categories,
      questions
    });
  } catch (error) {
    console.error("Fetch MCQs Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load practice questions."
    });
  }
};

export const getQuizProgress = async (req, res) => {
  try {
    const progress = await QuizProgress.findOne({ userId: req.userId }).lean();
    if (!progress) {
      return res.status(200).json({ success: true, progress: null });
    }

    return res.status(200).json({
      success: true,
      progress: {
        screen: progress.screen,
        mode: progress.mode,
        questionIds: progress.questionIds,
        questionIndex: progress.questionIndex,
        answers: progress.answers || {}
      }
    });
  } catch (error) {
    console.error("Fetch Quiz Progress Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch quiz progress."
    });
  }
};

export const saveQuizProgress = async (req, res) => {
  try {
    const {
      screen = "quiz",
      mode = "Practice",
      questionIds = [],
      questionIndex = 0,
      answers = {}
    } = req.body ?? {};

    const progress = await QuizProgress.findOneAndUpdate(
      { userId: req.userId },
      {
        screen,
        mode,
        questionIds: Array.isArray(questionIds) ? questionIds : [],
        questionIndex: Number(questionIndex) || 0,
        answers
      },
      { upsert: true, new: true }
    ).lean();

    return res.status(200).json({
      success: true,
      progress: {
        screen: progress.screen,
        mode: progress.mode,
        questionIds: progress.questionIds,
        questionIndex: progress.questionIndex,
        answers: progress.answers || {}
      }
    });
  } catch (error) {
    console.error("Save Quiz Progress Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to save quiz progress."
    });
  }
};

export const clearQuizProgress = async (req, res) => {
  try {
    await QuizProgress.deleteOne({ userId: req.userId });
    return res.status(200).json({ success: true });
  } catch (error) {
    console.error("Clear Quiz Progress Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to clear quiz progress."
    });
  }
};

export const getAttempts = async (req, res) => {
  try {
    const attempts = await TestAttempt.find({ userId: req.userId })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();

    const scores = attempts.map((attempt) => ({
      id: attempt._id,
      mode: attempt.mode,
      category: attempt.category,
      correct: attempt.correct,
      total: attempt.total,
      score: attempt.score,
      xpEarned: attempt.xpEarned,
      date: attempt.createdAt
    }));

    return res.status(200).json({ success: true, scores });
  } catch (error) {
    console.error("Fetch Attempts Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to fetch recent scores."
    });
  }
};

export const createAttempt = async (req, res) => {
  try {
    const {
      mode = "Practice",
      category,
      correct = 0,
      total = 0,
      durationMinutes = 5,
      answers = {}
    } = req.body ?? {};

    const safeTotal = Math.max(1, Number(total) || 1);
    const safeCorrect = Math.min(safeTotal, Math.max(0, Number(correct) || 0));
    const score = Math.round((safeCorrect / safeTotal) * 100);
    const xpEarned = safeCorrect * 15 + 10;

    const attempt = await TestAttempt.create({
      userId: req.userId,
      mode: String(mode),
      category: category || (mode === "Mixed test" ? "Mixed" : String(mode)),
      correct: safeCorrect,
      total: safeTotal,
      score,
      xpEarned,
      durationMinutes: Math.max(1, Number(durationMinutes) || 5),
      answers
    });

    await QuizProgress.deleteOne({ userId: req.userId });

    const totalAttempts = await TestAttempt.countDocuments({ userId: req.userId });
    const updatedUser = await recordUserActivity(req.userId, {
      xpDelta: xpEarned,
      studyMinutesDelta: Math.max(2, Math.round(safeTotal * 0.75)),
      testsCompletedCount: totalAttempts
    });

    const userIdStr = req.userId.toString();
    broadcastEvent("analytics_updated", { userId: userIdStr });
    broadcastEvent("leaderboard_updated", { userId: userIdStr });
    broadcastEvent("profile_updated", { userId: userIdStr });

    return res.status(201).json({
      success: true,
      attempt: {
        id: attempt._id,
        mode: attempt.mode,
        category: attempt.category,
        correct: attempt.correct,
        total: attempt.total,
        score: attempt.score,
        xpEarned: attempt.xpEarned,
        date: attempt.createdAt
      },
      userXp: updatedUser?.xp ?? 0,
      userStreak: updatedUser?.streak ?? 0
    });
  } catch (error) {
    console.error("Create Attempt Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to save quiz result."
    });
  }
};
