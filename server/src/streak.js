const day = (date) => date.toISOString().slice(0, 10);
const daysBefore = (now, n) => day(new Date(now.getTime() - n * 86_400_000));

/** The streak as it stands today: it lapses after a full day without a song. */
function currentStreak(profile, now = new Date()) {
  const last = profile.last_activity_date;
  return last === day(now) || last === daysBefore(now, 1) ? profile.current_streak || 0 : 0;
}

/** Profile fields to save after the user shares a song. */
function streakAfterShare(profile, now = new Date()) {
  const current =
    profile.last_activity_date === day(now)
      ? profile.current_streak || 1
      : currentStreak(profile, now) + 1;
  return {
    current_streak: current,
    best_streak: Math.max(current, profile.best_streak || 0),
    last_activity_date: day(now),
  };
}

module.exports = { currentStreak, streakAfterShare };
