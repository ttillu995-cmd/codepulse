const DEFAULT_TOPICS = [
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

const DIFFICULTIES = ['Easy', 'Medium', 'Hard'];
const PROBLEM_STATUSES = ['Solved', 'Attempted', 'Revision Needed'];
const TOPIC_STATUSES = ['Not Started', 'In Progress', 'Completed'];

module.exports = {
  PORT: process.env.PORT || 5000,
  JWT_SECRET: process.env.JWT_SECRET || 'codepulse_dev_secret_change_me',
  DEFAULT_TOPICS,
  DIFFICULTIES,
  PROBLEM_STATUSES,
  TOPIC_STATUSES
};
