const express = require('express');
const { DIFFICULTIES, PROBLEM_STATUSES } = require('../config');
const { protect } = require('../middleware/auth');
const store = require('../services/store');
const { DATE_RE, formatLocalDate, addDays, syncStreaks } = require('../services/streakService');

const router = express.Router();

const escapeCsv = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`;

const sanitizeProblemPayload = (body, fallbackDate) => {
  const difficulty = DIFFICULTIES.includes(body.difficulty) ? body.difficulty : 'Medium';
  const status = PROBLEM_STATUSES.includes(body.status) ? body.status : 'Solved';
  const solvedDate = DATE_RE.test(String(body.solvedDate || ''))
    ? String(body.solvedDate)
    : fallbackDate;

  return {
    title: String(body.title || '').trim(),
    url: String(body.url || '').trim(),
    difficulty,
    topic: String(body.topic || 'Arrays').trim(),
    status,
    approach: String(body.approach || '').trim(),
    complexity: String(body.complexity || '').trim(),
    timeSpentMinutes: Math.max(0, Number(body.timeSpentMinutes ?? 30) || 0),
    solvedDate
  };
};

router.get('/', protect, async (req, res) => {
  try {
    const { topic, difficulty, status, search } = req.query;
    const list = await store.findProblems(req.user._id, { topic, difficulty, status, search });
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const today = formatLocalDate(new Date());
    const payload = sanitizeProblemPayload(req.body, today);

    if (!payload.title) {
      return res.status(400).json({ message: 'Problem title is required' });
    }

    const prob = await store.createProblem(req.user._id, payload);

    if (prob.status === 'Solved') {
      await store.adjustTopicCount(req.user._id, prob.topic, prob.difficulty, 1);
    }

    await syncStreaks(req.user._id);
    res.status(201).json(prob);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/seed', protect, async (req, res) => {
  try {
    const today = DATE_RE.test(String(req.body?.today || ''))
      ? String(req.body.today)
      : formatLocalDate(new Date());

    const samples = [
      {
        title: 'Two Sum',
        url: 'https://leetcode.com/problems/two-sum/',
        difficulty: 'Easy',
        topic: 'Hashing',
        status: 'Solved',
        approach: 'Single-pass hash map storing value -> index complement.',
        complexity: 'O(n) / O(n)',
        timeSpentMinutes: 15,
        solvedDate: addDays(today, -3)
      },
      {
        title: 'Valid Anagram',
        url: 'https://leetcode.com/problems/valid-anagram/',
        difficulty: 'Easy',
        topic: 'Strings',
        status: 'Solved',
        approach: '26-slot frequency array count balance.',
        complexity: 'O(n) / O(1)',
        timeSpentMinutes: 12,
        solvedDate: addDays(today, -2)
      },
      {
        title: 'Longest Substring Without Repeating Characters',
        url: 'https://leetcode.com/problems/longest-substring-without-repeating-characters/',
        difficulty: 'Medium',
        topic: 'Sliding Window',
        status: 'Solved',
        approach: 'Expand right pointer, shrink left past last seen char index.',
        complexity: 'O(n) / O(k)',
        timeSpentMinutes: 28,
        solvedDate: addDays(today, -1)
      },
      {
        title: 'Search in Rotated Sorted Array',
        url: 'https://leetcode.com/problems/search-in-rotated-sorted-array/',
        difficulty: 'Medium',
        topic: 'Binary Search',
        status: 'Revision Needed',
        approach: 'Identify which half is sorted before narrowing bounds.',
        complexity: 'O(log n) / O(1)',
        timeSpentMinutes: 35,
        solvedDate: addDays(today, -1)
      },
      {
        title: 'Coin Change',
        url: 'https://leetcode.com/problems/coin-change/',
        difficulty: 'Medium',
        topic: 'Dynamic Programming',
        status: 'Solved',
        approach: 'Bottom-up 1D DP: dp[a] = min(dp[a], dp[a - coin] + 1).',
        complexity: 'O(amount * n) / O(amount)',
        timeSpentMinutes: 40,
        solvedDate: today
      },
      {
        title: 'Merge k Sorted Lists',
        url: 'https://leetcode.com/problems/merge-k-sorted-lists/',
        difficulty: 'Hard',
        topic: 'Linked Lists',
        status: 'Attempted',
        approach: 'Min-heap of size k or divide-and-conquer pairwise merge.',
        complexity: 'O(N log k) / O(k)',
        timeSpentMinutes: 45,
        solvedDate: today
      }
    ];

    const created = [];
    for (const item of samples) {
      const prob = await store.createProblem(req.user._id, item);
      if (prob.status === 'Solved') {
        await store.adjustTopicCount(req.user._id, prob.topic, prob.difficulty, 1);
      }
      created.push(prob);
    }

    await syncStreaks(req.user._id, today);
    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', protect, async (req, res) => {
  try {
    const existing = await store.findProblemById(req.params.id, req.user._id);
    if (!existing) {
      return res.status(404).json({ message: 'Problem not found' });
    }

    const merged = sanitizeProblemPayload({ ...existing, ...req.body }, existing.solvedDate);
    if (!merged.title) {
      return res.status(400).json({ message: 'Problem title is required' });
    }

    const updated = await store.updateProblem(req.params.id, req.user._id, merged);

    // Reconcile Topic solved counters when status/topic/difficulty changes
    if (existing.status === 'Solved') {
      await store.adjustTopicCount(req.user._id, existing.topic, existing.difficulty, -1);
    }
    if (updated.status === 'Solved') {
      await store.adjustTopicCount(req.user._id, updated.topic, updated.difficulty, 1);
    }

    await syncStreaks(req.user._id);
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    const removed = await store.deleteProblem(req.params.id, req.user._id);
    if (!removed) {
      return res.status(404).json({ message: 'Problem not found' });
    }

    if (removed.status === 'Solved') {
      await store.adjustTopicCount(req.user._id, removed.topic, removed.difficulty, -1);
    }

    await syncStreaks(req.user._id);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/csv', protect, async (req, res) => {
  try {
    const list = await store.findProblems(req.user._id);
    const rows = [
      'Title,Difficulty,Topic,Status,Date,TimeMinutes,Complexity,URL,Approach',
      ...list.map(p =>
        [
          escapeCsv(p.title),
          escapeCsv(p.difficulty),
          escapeCsv(p.topic),
          escapeCsv(p.status),
          escapeCsv(p.solvedDate),
          escapeCsv(p.timeSpentMinutes ?? 0),
          escapeCsv(p.complexity),
          escapeCsv(p.url),
          escapeCsv(p.approach)
        ].join(',')
      )
    ].join('\n');

    res.header('Content-Type', 'text/csv');
    res.attachment('codepulse-progress.csv').send(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
