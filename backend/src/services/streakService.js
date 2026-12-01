const store = require('./store');

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const formatLocalDate = (date = new Date()) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

const toUtcMs = (dateStr) => {
  const [y, m, d] = dateStr.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};

const addDays = (dateStr, deltaDays) => {
  const ms = toUtcMs(dateStr) + deltaDays * 86400000;
  return new Date(ms).toISOString().split('T')[0];
};

const syncStreaks = async (userId, todayOverride) => {
  const problems = await store.findProblems(userId, { status: 'Solved' });

  const dates = [
    ...new Set(
      problems
        .map(p => p.solvedDate)
        .filter(d => DATE_RE.test(String(d || '')))
    )
  ].sort();

  if (!dates.length) {
    await store.updateUserStreaks(userId, { currentStreak: 0, longestStreak: 0 });
    return { currentStreak: 0, longestStreak: 0 };
  }

  let longest = 1;
  let temp = 1;

  for (let i = 1; i < dates.length; i++) {
    const diffDays = Math.round((toUtcMs(dates[i]) - toUtcMs(dates[i - 1])) / 86400000);
    temp = diffDays === 1 ? temp + 1 : 1;
    longest = Math.max(longest, temp);
  }

  const today = DATE_RE.test(todayOverride || '') ? todayOverride : formatLocalDate(new Date());
  const yesterday = addDays(today, -1);

  let current = 0;
  let cursor = dates.includes(today)
    ? today
    : dates.includes(yesterday)
      ? yesterday
      : null;

  while (cursor && dates.includes(cursor)) {
    current++;
    cursor = addDays(cursor, -1);
  }

  await store.updateUserStreaks(userId, { currentStreak: current, longestStreak: longest });
  return { currentStreak: current, longestStreak: longest };
};

module.exports = {
  DATE_RE,
  formatLocalDate,
  addDays,
  syncStreaks
};
