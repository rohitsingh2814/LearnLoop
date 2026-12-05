import {
  AptitudeCategory,
  AptitudeMock,
  Company,
  LearningPath,
  ResumeTemplate,
  TechnicalSkill
} from "../models/Catalog.js";
import Mcq from "../models/Mcq.js";
import Resume from "../models/Resume.js";
import TestAttempt from "../models/TestAttempt.js";
import User from "../models/User.js";
import { DEFAULT_RESUME_SAMPLE, SAMPLE_APTITUDE_MCQ } from "../seed/seedData.js";
import { broadcastEvent } from "../services/realtimeService.js";
import { recordUserActivity } from "../services/userStatsService.js";

export const getTechnicalSkills = async (req, res) => {
  try {
    const [skills, user] = await Promise.all([
      TechnicalSkill.find().sort({ order: 1 }).lean(),
      req.userId ? User.findById(req.userId).select("skillProgress").lean() : null
    ]);

    const userProgress = user?.skillProgress || {};

    const items = skills.map((skill) => ({
      title: skill.title,
      level: skill.level,
      questions: skill.questions,
      progress:
        typeof userProgress[skill.title] === "number"
          ? userProgress[skill.title]
          : 0,
      communityBaseline: skill.defaultProgress
    }));

    return res.status(200).json({
      success: true,
      count: items.length,
      skills: items
    });
  } catch (error) {
    console.error("Fetch Technical Skills Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load technical skills."
    });
  }
};

export const practiceTechnicalSkill = async (req, res) => {
  try {
    const { title } = req.params;
    const skill = await TechnicalSkill.findOne({ title }).lean();
    if (!skill) {
      return res.status(404).json({
        success: false,
        message: "Skill track not found."
      });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    const currentProgress = user.skillProgress?.get(skill.title) ?? 0;
    const nextProgress = Math.min(100, currentProgress + 10);
    user.skillProgress.set(skill.title, nextProgress);
    await user.save();

    const totalAttempts = await TestAttempt.countDocuments({ userId: req.userId });
    await recordUserActivity(req.userId, {
      xpDelta: 25,
      studyMinutesDelta: 10,
      testsCompletedCount: totalAttempts
    });

    const userIdStr = req.userId.toString();
    broadcastEvent("analytics_updated", { userId: userIdStr });
    broadcastEvent("leaderboard_updated", { userId: userIdStr });
    broadcastEvent("profile_updated", { userId: userIdStr });

    return res.status(200).json({
      success: true,
      skill: {
        title: skill.title,
        level: skill.level,
        questions: skill.questions,
        progress: nextProgress
      }
    });
  } catch (error) {
    console.error("Practice Technical Skill Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update skill progress."
    });
  }
};

export const getAptitudeData = async (req, res) => {
  try {
    const [categories, mocks, mcqCounts, latestMcq, userAttempts] = await Promise.all([
      AptitudeCategory.find().sort({ order: 1 }).lean(),
      AptitudeMock.find().sort({ order: 1 }).lean(),
      Mcq.aggregate([{ $group: { _id: "$category", count: { $sum: 1 } } }]),
      Mcq.findOne().sort({ questionId: 1 }).lean(),
      req.userId
        ? TestAttempt.find({ userId: req.userId }).sort({ createdAt: -1 }).lean()
        : []
    ]);

    const countByCategory = Object.fromEntries(
      mcqCounts.map((entry) => [entry._id, entry.count])
    );

    const formattedCategories = categories.map((cat) => ({
      title: cat.title,
      topics: cat.topics,
      questions: countByCategory[cat.title] ?? cat.questions
    }));

    const formattedMocks = mocks.map((mock) => {
      const matchingAttempt = userAttempts.find(
        (attempt) =>
          attempt.mode === mock.title || attempt.category === mock.category
      );
      return {
        title: mock.title,
        category: mock.category,
        duration: mock.duration,
        score: matchingAttempt ? `${matchingAttempt.score}%` : mock.defaultScore
      };
    });

    const sampleMcq = latestMcq
      ? {
          id: latestMcq.questionId,
          category: latestMcq.category,
          question: latestMcq.question,
          options: latestMcq.options,
          answer: ["A", "B", "C", "D"].indexOf(latestMcq.answer)
        }
      : SAMPLE_APTITUDE_MCQ;

    return res.status(200).json({
      success: true,
      categories: formattedCategories,
      mocks: formattedMocks,
      sampleMcq,
      totalMcqs: mcqCounts.reduce((sum, item) => sum + item.count, 0)
    });
  } catch (error) {
    console.error("Fetch Aptitude Data Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load aptitude data."
    });
  }
};

export const getLearningPaths = async (req, res) => {
  try {
    const [paths, user] = await Promise.all([
      LearningPath.find().sort({ order: 1 }).lean(),
      req.userId ? User.findById(req.userId).select("completedLessons").lean() : null
    ]);

    const completedSet = new Set(user?.completedLessons || []);

    const formattedPaths = paths.map((pathDoc) => {
      const totalLessons = pathDoc.levels.reduce(
        (sum, lvl) => sum + lvl.lessons.length,
        0
      );
      let completedCount = 0;

      const levels = pathDoc.levels.map((lvl) => ({
        name: lvl.name,
        lessons: lvl.lessons,
        completedLessons: lvl.lessons.filter((lesson) => {
          const key = `${pathDoc.title}::${lesson}`;
          const done = completedSet.has(key);
          if (done) completedCount += 1;
          return done;
        })
      }));

      const completion =
        totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0;

      return {
        title: pathDoc.title,
        completion,
        completedCount,
        totalLessons,
        levels
      };
    });

    return res.status(200).json({
      success: true,
      count: formattedPaths.length,
      paths: formattedPaths
    });
  } catch (error) {
    console.error("Fetch Learning Paths Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load learning paths."
    });
  }
};

export const toggleLearningPathLesson = async (req, res) => {
  try {
    const { pathTitle, lesson } = req.body ?? {};
    if (!pathTitle || !lesson) {
      return res.status(400).json({
        success: false,
        message: "pathTitle and lesson are required."
      });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    const key = `${pathTitle}::${lesson}`;
    const existing = user.completedLessons || [];
    const alreadyCompleted = existing.includes(key);

    if (alreadyCompleted) {
      user.completedLessons = existing.filter((item) => item !== key);
    } else {
      user.completedLessons = [...existing, key];
    }

    await user.save();

    if (!alreadyCompleted) {
      const totalAttempts = await TestAttempt.countDocuments({ userId: req.userId });
      await recordUserActivity(req.userId, {
        xpDelta: 20,
        studyMinutesDelta: 15,
        testsCompletedCount: totalAttempts
      });
    }

    const userIdStr = req.userId.toString();
    broadcastEvent("analytics_updated", { userId: userIdStr });
    broadcastEvent("leaderboard_updated", { userId: userIdStr });
    broadcastEvent("profile_updated", { userId: userIdStr });

    return res.status(200).json({
      success: true,
      completed: !alreadyCompleted,
      completedLessons: user.completedLessons
    });
  } catch (error) {
    console.error("Toggle Lesson Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to update lesson status."
    });
  }
};

export const getCompanies = async (req, res) => {
  try {
    const [companies, companyMcqCounts] = await Promise.all([
      Company.find().sort({ order: 1 }).lean(),
      Mcq.aggregate([
        { $match: { company: { $ne: null } } },
        { $group: { _id: "$company", count: { $sum: 1 } } }
      ])
    ]);

    const mcqCountByCompany = {};
    for (const row of companyMcqCounts) {
      mcqCountByCompany[row._id] = row.count;
    }

    return res.status(200).json({
      success: true,
      count: companies.length,
      companies: companies.map((company) => ({
        name: company.name,
        questions: mcqCountByCompany[company.name] || company.questions,
        companyMcqCount: mcqCountByCompany[company.name] || 0,
        aptitude: company.aptitude,
        technical: company.technical,
        interview: company.interview
      }))
    });
  } catch (error) {
    console.error("Fetch Companies Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load company preparation data."
    });
  }
};

export const getLeaderboard = async (req, res) => {
  try {
    const period = req.query.period === "Monthly" ? "Monthly" : "Weekly";
    const days = period === "Weekly" ? 7 : 30;
    const sinceDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const [users, recentXpDocs] = await Promise.all([
      User.find({ isActive: true })
        .select("name username xp streak achievement")
        .lean(),
      TestAttempt.aggregate([
        { $match: { createdAt: { $gte: sinceDate } } },
        { $group: { _id: "$userId", periodXp: { $sum: "$xpEarned" } } }
      ])
    ]);

    const periodXpMap = Object.fromEntries(
      recentXpDocs.map((entry) => [entry._id.toString(), entry.periodXp])
    );

    const sorted = users
      .map((user) => {
        const recentXp = periodXpMap[user._id.toString()] || 0;
        const displayXp =
          period === "Weekly" ? user.xp || 0 : (user.xp || 0) + recentXp;
        return {
          id: user._id.toString(),
          name: user.name,
          xp: displayXp,
          streak: user.streak || 0,
          achievement: user.achievement || "New Learner",
          isCurrentUser: req.userId ? user._id.toString() === req.userId.toString() : false
        };
      })
      .sort((a, b) => b.xp - a.xp || b.streak - a.streak)
      .map((entry, index) => ({
        rank: index + 1,
        ...entry
      }));

    return res.status(200).json({
      success: true,
      period,
      totalUsers: sorted.length,
      students: sorted
    });
  } catch (error) {
    console.error("Fetch Leaderboard Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load leaderboard."
    });
  }
};

export const getResumeData = async (req, res) => {
  try {
    const [templates, savedResume, user] = await Promise.all([
      ResumeTemplate.find().sort({ order: 1 }).lean(),
      req.userId ? Resume.findOne({ userId: req.userId }).lean() : null,
      req.userId ? User.findById(req.userId).lean() : null
    ]);

    const resume = savedResume
      ? {
          template: savedResume.template || "Modern",
          personal: savedResume.personal,
          summary: savedResume.summary,
          education: savedResume.education,
          skills: savedResume.skills,
          projects: savedResume.projects,
          experience: savedResume.experience
        }
      : {
          ...DEFAULT_RESUME_SAMPLE,
          personal: {
            ...DEFAULT_RESUME_SAMPLE.personal,
            name: user?.name || DEFAULT_RESUME_SAMPLE.personal.name,
            email: user?.email || DEFAULT_RESUME_SAMPLE.personal.email,
            location: user?.location || DEFAULT_RESUME_SAMPLE.personal.location,
            role: user?.headline || DEFAULT_RESUME_SAMPLE.personal.role
          },
          summary: user?.bio || DEFAULT_RESUME_SAMPLE.summary,
          skills:
            Array.isArray(user?.skills) && user.skills.length > 0
              ? user.skills
              : DEFAULT_RESUME_SAMPLE.skills
        };

    return res.status(200).json({
      success: true,
      templates: templates.map((t) => ({
        name: t.name,
        description: t.description
      })),
      resume
    });
  } catch (error) {
    console.error("Fetch Resume Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load resume data."
    });
  }
};

export const saveResumeData = async (req, res) => {
  try {
    const {
      template = "Modern",
      personal = {},
      summary = "",
      education = "",
      skills = [],
      projects = [],
      experience = []
    } = req.body ?? {};

    const updated = await Resume.findOneAndUpdate(
      { userId: req.userId },
      {
        template,
        personal: {
          name: String(personal.name || ""),
          role: String(personal.role || ""),
          email: String(personal.email || ""),
          phone: String(personal.phone || ""),
          location: String(personal.location || "")
        },
        summary: String(summary || ""),
        education: String(education || ""),
        skills: Array.isArray(skills) ? skills.map(String) : [],
        projects: Array.isArray(projects) ? projects.map(String) : [],
        experience: Array.isArray(experience) ? experience.map(String) : []
      },
      { upsert: true, new: true }
    ).lean();

    broadcastEvent("profile_updated", { userId: req.userId.toString() });

    return res.status(200).json({
      success: true,
      message: "Resume saved to your account.",
      resume: {
        template: updated.template,
        personal: updated.personal,
        summary: updated.summary,
        education: updated.education,
        skills: updated.skills,
        projects: updated.projects,
        experience: updated.experience
      }
    });
  } catch (error) {
    console.error("Save Resume Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to save resume."
    });
  }
};

export const getPerformanceAnalytics = async (req, res) => {
  try {
    const [user, attempts, totalMcqs, learningPaths, technicalSkills] =
      await Promise.all([
        User.findById(req.userId).lean(),
        TestAttempt.find({ userId: req.userId }).sort({ createdAt: -1 }).lean(),
        Mcq.countDocuments(),
        LearningPath.find().sort({ order: 1 }).lean(),
        TechnicalSkill.find().sort({ order: 1 }).lean()
      ]);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found."
      });
    }

    const testsCompleted = attempts.length;
    const overall =
      testsCompleted > 0
        ? Math.round(
            attempts.reduce((sum, item) => sum + (item.score || 0), 0) /
              testsCompleted
          )
        : 0;

    const studyHours = Number(((user.studyMinutes || 0) / 60).toFixed(1));
    const currentStreak = user.streak || 0;

    // Aggregate real subject/category scores from TestAttempts
    const subjectBuckets = {};
    for (const attempt of attempts) {
      const key = attempt.category || attempt.mode || "General";
      if (!subjectBuckets[key]) {
        subjectBuckets[key] = { totalScore: 0, count: 0 };
      }
      subjectBuckets[key].totalScore += attempt.score || 0;
      subjectBuckets[key].count += 1;
    }

    let subjects = Object.entries(subjectBuckets).map(([name, data]) => ({
      name,
      score: Math.round(data.totalScore / data.count)
    }));

    // Merge tracked technical skill progress when no test attempts exist for a skill yet
    const skillProgressObj = user.skillProgress || {};
    for (const skill of technicalSkills) {
      if (
        typeof skillProgressObj[skill.title] === "number" &&
        !subjects.some((s) => s.name === skill.title)
      ) {
        subjects.push({
          name: skill.title,
          score: skillProgressObj[skill.title]
        });
      }
    }

    subjects = subjects.slice(0, 6);

    const testHistory = attempts.slice(0, 8).map((attempt) => ({
      id: attempt._id,
      title: attempt.mode,
      category: attempt.category,
      score: attempt.score,
      correct: attempt.correct,
      total: attempt.total,
      date: new Date(attempt.createdAt).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric"
      })
    }));

    // Chronological trend from recent attempts (oldest -> newest)
    const chronological = [...attempts].slice(0, 8).reverse();
    const progress = chronological.map((attempt, index) => ({
      label: `#${index + 1}`,
      value: attempt.score
    }));

    // Count completed courses
    const completedSet = new Set(user.completedLessons || []);
    const coursesCompleted = learningPaths.filter((pathDoc) => {
      const allLessons = pathDoc.levels.flatMap((lvl) => lvl.lessons);
      return (
        allLessons.length > 0 &&
        allLessons.every((lesson) =>
          completedSet.has(`${pathDoc.title}::${lesson}`)
        )
      );
    }).length;

    let recommendation =
      "Take your first practice quiz in Practice MCQs or complete a Learning Path lesson to generate live insights.";
    if (subjects.length > 0) {
      const weakest = [...subjects].sort((a, b) => a.score - b.score)[0];
      recommendation = `Focus on ${weakest.name} (currently ${weakest.score}%) and take another timed practice set to boost your overall score.`;
    }

    return res.status(200).json({
      success: true,
      analytics: {
        overall,
        testsCompleted,
        studyHours,
        currentStreak,
        xp: user.xp || 0,
        coursesCompleted,
        completedLessonsCount: completedSet.size,
        totalMcqs,
        subjects,
        testHistory,
        progress,
        recommendation,
        updatedAt: new Date().toISOString()
      }
    });
  } catch (error) {
    console.error("Fetch Analytics Error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to load performance analytics."
    });
  }
};
