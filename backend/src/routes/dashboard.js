const express = require('express');
const { DEFAULT_TOPICS } = require('../config');
const { protect } = require('../middleware/auth');
const store = require('../services/store');
const { DATE_RE, formatLocalDate, addDays, syncStreaks } = require('../services/streakService');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    const today = DATE_RE.test(String(req.query.today || ''))
      ? String(req.query.today)
      : formatLocalDate(new Date());

    const streaks = await syncStreaks(req.user._id, today);

    let [problems, topics, goals] = await Promise.all([
      store.findProblems(req.user._id),
      store.findTopics(req.user._id),
      store.findGoals(req.user._id)
    ]);

    if (!topics.length) {
      topics = await store.createDefaultTopics(req.user._id, DEFAULT_TOPICS);
    }

    const solved = problems.filter(p => p.status === 'Solved');
    const attempted = problems.filter(p => p.status === 'Attempted');
    const revisions = problems.filter(p => p.status === 'Revision Needed');

    const totalMinutes = problems.reduce((acc, p) => acc + (Number(p.timeSpentMinutes) || 0), 0);

    const activityMap = {};
    solved.forEach(p => {
      if (DATE_RE.test(String(p.solvedDate || ''))) {
        activityMap[p.solvedDate] = (activityMap[p.solvedDate] || 0) + 1;
      }
    });

    const last7Days = Array.from({ length: 7 }, (_, i) => {
      const d = addDays(today, -(6 - i));
      return { date: d.slice(5), fullDate: d, solved: activityMap[d] || 0 };
    });

    const totalTopicSolved = topics.reduce(
      (sum, t) => sum + (t.easy || 0) + (t.medium || 0) + (t.hard || 0),
      0
    );
    const totalTopicTarget = topics.reduce((sum, t) => sum + (t.target || 20), 0) || 1;

    res.json({
      stats: {
        totalLogged: problems.length,
        totalSolved: solved.length,
        attemptedCount: attempted.length,
        revisionCount: revisions.length,
        solvedToday: activityMap[today] || 0,
        easy: solved.filter(p => p.difficulty === 'Easy').length,
        medium: solved.filter(p => p.difficulty === 'Medium').length,
        hard: solved.filter(p => p.difficulty === 'Hard').length,
        hours: (totalMinutes / 60).toFixed(1),
        progress: Math.min(100, Math.round((totalTopicSolved / totalTopicTarget) * 100)),
        completedGoals: goals.filter(g => g.completed).length,
        totalGoals: goals.length,
        ...streaks
      },
      activityMap,
      last7Days,
      recent: problems.slice(0, 6),
      revisions: revisions.slice(0, 8),
      topicChart: topics.map(t => ({
        name: t.name,
        solved: (t.easy || 0) + (t.medium || 0) + (t.hard || 0),
        target: t.target || 20
      }))
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
