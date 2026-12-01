const express = require('express');
const { DEFAULT_TOPICS, TOPIC_STATUSES } = require('../config');
const { protect } = require('../middleware/auth');
const store = require('../services/store');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    let topics = await store.findTopics(req.user._id);
    if (!topics.length) {
      topics = await store.createDefaultTopics(req.user._id, DEFAULT_TOPICS);
    }
    res.json(topics);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', protect, async (req, res) => {
  try {
    const patch = {};
    if (TOPIC_STATUSES.includes(req.body.status)) patch.status = req.body.status;
    if (req.body.easy !== undefined) patch.easy = Math.max(0, Number(req.body.easy) || 0);
    if (req.body.medium !== undefined) patch.medium = Math.max(0, Number(req.body.medium) || 0);
    if (req.body.hard !== undefined) patch.hard = Math.max(0, Number(req.body.hard) || 0);
    if (req.body.target !== undefined) patch.target = Math.max(1, Number(req.body.target) || 1);
    if (req.body.notes !== undefined) patch.notes = String(req.body.notes);

    const updated = await store.updateTopic(req.params.id, req.user._id, patch);
    if (!updated) {
      return res.status(404).json({ message: 'Topic not found' });
    }
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
