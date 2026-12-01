export const DEFAULT_TOPICS = [
  'Arrays',
  'Strings',
  'Hashing',
  'Two Pointers',
  'Sliding Window',
  'Binary Search',
  'Linked Lists',
  'Stack & Queue',
  'Recursion & Backtracking',
  'Trees',
  'Graphs',
  'Dynamic Programming',
  'Greedy',
  'Bit Manipulation'
];

export const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];
export const PROBLEM_STATUSES = ['Solved', 'Attempted', 'Revision Needed'];
export const TOPIC_STATUSES = ['Not Started', 'In Progress', 'Completed'];

export const DIFFICULTY_BADGE = {
  Easy: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
  Medium: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
  Hard: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20'
};

export const STATUS_BADGE = {
  Solved: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400',
  Attempted: 'bg-sky-500/10 text-sky-600 dark:text-sky-400',
  'Revision Needed': 'bg-amber-500/10 text-amber-600 dark:text-amber-400'
};

export function getTodayDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getLastNDays(n, endDateStr = getTodayDate()) {
  const [y, m, d] = endDateStr.split('-').map(Number);
  const endUtc = Date.UTC(y, m - 1, d);
  return Array.from({ length: n }, (_, i) => {
    const ms = endUtc - (n - 1 - i) * 86400000;
    return new Date(ms).toISOString().split('T')[0];
  });
}
