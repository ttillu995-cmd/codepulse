const express = require('express');
const { protect } = require('../middleware/auth');
const store = require('../services/store');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    res.json(await store.findGoals(req.user._id));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const title = String(req.body.title || '').trim();
    if (!title) {
      return res.status(400).json({ message: 'Goal title is required' });
    }
    const target = Math.max(1, Number(req.body.target ?? 1) || 1);
    const current = Math.max(0, Number(req.body.current ?? 0) || 0);
    const goal = await store.createGoal(req.user._id, {
      title,
      target,
      current,
      completed: Boolean(req.body.completed) || current >= target
    });
    res.status(201).json(goal);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', protect, async (req, res) => {
  try {
    const patch = {};
    if (req.body.title !== undefined) patch.title = String(req.body.title).trim();
    if (req.body.target !== undefined) patch.target = Math.max(1, Number(req.body.target) || 1);
    if (req.body.current !== undefined) patch.current = Math.max(0, Number(req.body.current) || 0);
    if (req.body.completed !== undefined) patch.completed = Boolean(req.body.completed);

    const updated = await store.updateGoal(req.params.id, req.user._id, patch);
    if (!updated) {
      return res.status(404).json({ message: 'Goal not found' });
    }
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    const removed = await store.deleteGoal(req.params.id, req.user._id);
    if (!removed) {
      return res.status(404).json({ message: 'Goal not found' });
    }
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
