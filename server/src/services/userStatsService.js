import User from "../models/User.js";

function computeAchievement({ xp, streak, testsCompleted }) {
  if (streak >= 14) return "Streak Master";
  if (xp >= 2000) return "Placement Ready";
  if (testsCompleted >= 5) return "Quiz Specialist";
  if (xp >= 200) return "Active Learner";
  return "Rising Learner";
}

export async function recordUserActivity(
  userId,
  { xpDelta = 0, studyMinutesDelta = 0, testsCompletedCount = null } = {}
) {
  const user = await User.findById(userId);
  if (!user) return null;

  const now = new Date();
  const todayUtc = now.toISOString().slice(0, 10);
  const yesterday = new Date(now);
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const yesterdayUtc = yesterday.toISOString().slice(0, 10);

  const lastDateUtc = user.lastActiveDate
    ? new Date(user.lastActiveDate).toISOString().slice(0, 10)
    : null;

  let nextStreak = user.streak || 0;
  if (lastDateUtc === todayUtc) {
    nextStreak = Math.max(nextStreak, 1);
  } else if (lastDateUtc === yesterdayUtc) {
    nextStreak = nextStreak + 1;
  } else {
    nextStreak = 1;
  }

  user.xp = (user.xp || 0) + xpDelta;
  user.studyMinutes = (user.studyMinutes || 0) + studyMinutesDelta;
  user.streak = nextStreak;
  user.lastActiveDate = now;
  user.achievement = computeAchievement({
    xp: user.xp,
    streak: nextStreak,
    testsCompleted: testsCompletedCount ?? 0
  });

  await user.save();
  return user;
}
