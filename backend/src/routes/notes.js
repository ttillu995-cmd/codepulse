const express = require('express');
const { protect } = require('../middleware/auth');
const store = require('../services/store');

const router = express.Router();

router.get('/', protect, async (req, res) => {
  try {
    res.json(await store.findNotes(req.user._id));
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const title = String(req.body.title || '').trim();
    const content = String(req.body.content || '').trim();
    if (!title || !content) {
      return res.status(400).json({ message: 'Note title and content are required' });
    }
    const note = await store.createNote(req.user._id, {
      title,
      topic: String(req.body.topic || 'Arrays').trim(),
      content,
      complexity: String(req.body.complexity || '').trim(),
      revision: Boolean(req.body.revision)
    });
    res.status(201).json(note);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', protect, async (req, res) => {
  try {
    const patch = {};
    if (req.body.title !== undefined) patch.title = String(req.body.title).trim();
    if (req.body.topic !== undefined) patch.topic = String(req.body.topic).trim();
    if (req.body.content !== undefined) patch.content = String(req.body.content).trim();
    if (req.body.complexity !== undefined) patch.complexity = String(req.body.complexity).trim();
    if (req.body.revision !== undefined) patch.revision = Boolean(req.body.revision);

    const updated = await store.updateNote(req.params.id, req.user._id, patch);
    if (!updated) {
      return res.status(404).json({ message: 'Note not found' });
    }
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', protect, async (req, res) => {
  try {
    const removed = await store.deleteNote(req.params.id, req.user._id);
    if (!removed) {
      return res.status(404).json({ message: 'Note not found' });
    }
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
