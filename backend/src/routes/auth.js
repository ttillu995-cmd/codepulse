const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { DEFAULT_TOPICS, JWT_SECRET } = require('../config');
const { protect } = require('../middleware/auth');
const store = require('../services/store');

const router = express.Router();

const signToken = (id) => jwt.sign({ id }, JWT_SECRET, { expiresIn: '30d' });

router.post('/register', async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }
    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }
    if (await store.findUserByEmail(email)) {
      return res.status(400).json({ message: 'An account with this email already exists' });
    }

    const user = await store.createUser({ name, email, password });

    await store.createDefaultTopics(user._id, DEFAULT_TOPICS);
    await store.createGoal(user._id, {
      title: 'Solve 2 DSA problems today',
      target: 2,
      current: 0,
      completed: false
    });

    res.status(201).json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token: signToken(user._id)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const email = String(req.body.email || '').trim().toLowerCase();
    const password = String(req.body.password || '');

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await store.findUserByEmail(email);
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    res.json({
      _id: user._id,
      name: user.name,
      email: user.email,
      token: signToken(user._id)
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/me', protect, async (req, res) => {
  res.json({
    _id: req.user._id,
    name: req.user.name,
    email: req.user.email,
    currentStreak: req.user.currentStreak || 0,
    longestStreak: req.user.longestStreak || 0
  });
});

module.exports = router;
