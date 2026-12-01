const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const { User, Problem, Topic, Goal, Note } = require('../models');

const DATA_DIR = path.join(__dirname, '..', '..', 'data');
const DB_FILE = path.join(DATA_DIR, 'db.json');

let mode = 'local'; // 'mongodb' | 'local'
let localDb = { users: [], problems: [], topics: [], goals: [], notes: [] };

const loadLocalDb = () => {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (fs.existsSync(DB_FILE)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
      localDb = {
        users: Array.isArray(parsed.users) ? parsed.users : [],
        problems: Array.isArray(parsed.problems) ? parsed.problems : [],
        topics: Array.isArray(parsed.topics) ? parsed.topics : [],
        goals: Array.isArray(parsed.goals) ? parsed.goals : [],
        notes: Array.isArray(parsed.notes) ? parsed.notes : []
      };
    } catch {
      localDb = { users: [], problems: [], topics: [], goals: [], notes: [] };
    }
  } else {
    saveLocalDb();
  }
};

const saveLocalDb = () => {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tmpFile = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(localDb, null, 2), 'utf8');
  fs.renameSync(tmpFile, DB_FILE);
};

const init = async (mongoUri) => {
  if (mongoUri && process.env.USE_LOCAL_DB !== 'true') {
    try {
      await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 3000 });
      mode = 'mongodb';
      console.log('Connected to MongoDB');
      return mode;
    } catch (err) {
      console.warn(`MongoDB unavailable (${err.message}). Falling back to local JSON store at ${DB_FILE}`);
    }
  } else {
    console.log(`Using local JSON store at ${DB_FILE}`);
  }
  mode = 'local';
  loadLocalDb();
  return mode;
};

const getMode = () => mode;
const isMongo = () => mode === 'mongodb';
const newId = () => crypto.randomUUID();
const nowIso = () => new Date().toISOString();

const stripPassword = (user) => {
  if (!user) return null;
  const { password, ...rest } = user;
  return rest;
};

const sortByDateDesc = (a, b) => {
  const dateDiff = String(b.solvedDate || '').localeCompare(String(a.solvedDate || ''));
  if (dateDiff !== 0) return dateDiff;
  return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
};

module.exports = {
  init,
  getMode,

  // --- USERS ---
  async findUserByEmail(email) {
    const normalized = String(email || '').trim().toLowerCase();
    if (isMongo()) {
      return User.findOne({ email: normalized }).lean();
    }
    return localDb.users.find(u => u.email === normalized) || null;
  },

  async findUserById(id, { includePassword = false } = {}) {
    if (isMongo()) {
      const q = User.findById(id);
      if (!includePassword) q.select('-password');
      return q.lean();
    }
    const found = localDb.users.find(u => String(u._id) === String(id)) || null;
    return includePassword ? found : stripPassword(found);
  },

  async createUser({ name, email, password }) {
    const normalized = String(email || '').trim().toLowerCase();
    if (isMongo()) {
      const created = await User.create({ name: name.trim(), email: normalized, password });
      return stripPassword(created.toObject());
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = {
      _id: newId(),
      name: name.trim(),
      email: normalized,
      password: hashedPassword,
      currentStreak: 0,
      longestStreak: 0,
      createdAt: nowIso(),
      updatedAt: nowIso()
    };
    localDb.users.push(user);
    saveLocalDb();
    return stripPassword(user);
  },

  async updateUserStreaks(userId, { currentStreak, longestStreak }) {
    if (isMongo()) {
      await User.findByIdAndUpdate(userId, { currentStreak, longestStreak });
      return;
    }
    const user = localDb.users.find(u => String(u._id) === String(userId));
    if (user) {
      user.currentStreak = currentStreak;
      user.longestStreak = longestStreak;
      user.updatedAt = nowIso();
      saveLocalDb();
    }
  },

  // --- PROBLEMS ---
  async findProblems(userId, { topic, difficulty, status, search } = {}) {
    if (isMongo()) {
      const q = { user: userId };
      if (topic && topic !== 'All') q.topic = topic;
      if (difficulty && difficulty !== 'All') q.difficulty = difficulty;
      if (status && status !== 'All') q.status = status;
      if (search && search.trim()) {
        const regex = { $regex: search.trim(), $options: 'i' };
        q.$or = [{ title: regex }, { topic: regex }, { approach: regex }];
      }
      return Problem.find(q).sort({ solvedDate: -1, createdAt: -1 }).lean();
    }

    const term = String(search || '').trim().toLowerCase();
    return localDb.problems
      .filter(p => String(p.user) === String(userId))
      .filter(p => !topic || topic === 'All' || p.topic === topic)
      .filter(p => !difficulty || difficulty === 'All' || p.difficulty === difficulty)
      .filter(p => !status || status === 'All' || p.status === status)
      .filter(p => {
        if (!term) return true;
        return (
          String(p.title || '').toLowerCase().includes(term) ||
          String(p.topic || '').toLowerCase().includes(term) ||
          String(p.approach || '').toLowerCase().includes(term)
        );
      })
      .sort(sortByDateDesc);
  },

  async findProblemById(id, userId) {
    if (isMongo()) {
      return Problem.findOne({ _id: id, user: userId }).lean();
    }
    return localDb.problems.find(
      p => String(p._id) === String(id) && String(p.user) === String(userId)
    ) || null;
  },

  async createProblem(userId, data) {
    if (isMongo()) {
      const doc = await Problem.create({ ...data, user: userId });
      return doc.toObject();
    }
    const prob = {
      _id: newId(),
      user: userId,
      title: data.title,
      url: data.url || '',
      difficulty: data.difficulty || 'Medium',
      topic: data.topic,
      status: data.status || 'Solved',
      approach: data.approach || '',
      complexity: data.complexity || '',
      timeSpentMinutes: Number(data.timeSpentMinutes ?? 30),
      solvedDate: data.solvedDate,
      createdAt: nowIso(),
      updatedAt: nowIso()
    };
    localDb.problems.push(prob);
    saveLocalDb();
    return prob;
  },

  async updateProblem(id, userId, patch) {
    if (isMongo()) {
      return Problem.findOneAndUpdate(
        { _id: id, user: userId },
        patch,
        { new: true, runValidators: true }
      ).lean();
    }
    const idx = localDb.problems.findIndex(
      p => String(p._id) === String(id) && String(p.user) === String(userId)
    );
    if (idx === -1) return null;
    localDb.problems[idx] = {
      ...localDb.problems[idx],
      ...patch,
      updatedAt: nowIso()
    };
    saveLocalDb();
    return localDb.problems[idx];
  },

  async deleteProblem(id, userId) {
    if (isMongo()) {
      return Problem.findOneAndDelete({ _id: id, user: userId }).lean();
    }
    const idx = localDb.problems.findIndex(
      p => String(p._id) === String(id) && String(p.user) === String(userId)
    );
    if (idx === -1) return null;
    const [removed] = localDb.problems.splice(idx, 1);
    saveLocalDb();
    return removed;
  },

  // --- TOPICS ---
  async findTopics(userId) {
    if (isMongo()) {
      return Topic.find({ user: userId }).sort({ createdAt: 1 }).lean();
    }
    return localDb.topics.filter(t => String(t.user) === String(userId));
  },

  async createDefaultTopics(userId, names) {
    if (isMongo()) {
      const docs = await Topic.insertMany(names.map(name => ({ user: userId, name })));
      return docs.map(d => d.toObject());
    }
    const created = names.map(name => ({
      _id: newId(),
      user: userId,
      name,
      status: 'Not Started',
      easy: 0,
      medium: 0,
      hard: 0,
      target: 20,
      notes: '',
      createdAt: nowIso(),
      updatedAt: nowIso()
    }));
    localDb.topics.push(...created);
    saveLocalDb();
    return created;
  },

  async adjustTopicCount(userId, topicName, difficulty, delta) {
    const field = String(difficulty || '').toLowerCase();
    if (!['easy', 'medium', 'hard'].includes(field) || !delta) return;

    if (isMongo()) {
      const topic = await Topic.findOne({ user: userId, name: topicName });
      if (!topic) return;
      topic[field] = Math.max(0, (topic[field] || 0) + delta);
      if (delta > 0 && topic.status === 'Not Started') {
        topic.status = 'In Progress';
      }
      await topic.save();
      return;
    }

    const topic = localDb.topics.find(
      t => String(t.user) === String(userId) && t.name === topicName
    );
    if (!topic) return;
    topic[field] = Math.max(0, (topic[field] || 0) + delta);
    if (delta > 0 && topic.status === 'Not Started') {
      topic.status = 'In Progress';
    }
    topic.updatedAt = nowIso();
    saveLocalDb();
  },

  async updateTopic(id, userId, patch) {
    if (isMongo()) {
      return Topic.findOneAndUpdate(
        { _id: id, user: userId },
        patch,
        { new: true, runValidators: true }
      ).lean();
    }
    const idx = localDb.topics.findIndex(
      t => String(t._id) === String(id) && String(t.user) === String(userId)
    );
    if (idx === -1) return null;
    localDb.topics[idx] = {
      ...localDb.topics[idx],
      ...patch,
      updatedAt: nowIso()
    };
    saveLocalDb();
    return localDb.topics[idx];
  },

  // --- GOALS ---
  async findGoals(userId) {
    if (isMongo()) {
      return Goal.find({ user: userId }).sort({ createdAt: -1 }).lean();
    }
    return localDb.goals
      .filter(g => String(g.user) === String(userId))
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  },

  async createGoal(userId, data) {
    if (isMongo()) {
      const doc = await Goal.create({ ...data, user: userId });
      return doc.toObject();
    }
    const goal = {
      _id: newId(),
      user: userId,
      title: data.title,
      target: Number(data.target ?? 1),
      current: Number(data.current ?? 0),
      completed: Boolean(data.completed ?? false),
      createdAt: nowIso(),
      updatedAt: nowIso()
    };
    localDb.goals.push(goal);
    saveLocalDb();
    return goal;
  },

  async updateGoal(id, userId, patch) {
    if (isMongo()) {
      return Goal.findOneAndUpdate(
        { _id: id, user: userId },
        patch,
        { new: true, runValidators: true }
      ).lean();
    }
    const idx = localDb.goals.findIndex(
      g => String(g._id) === String(id) && String(g.user) === String(userId)
    );
    if (idx === -1) return null;
    localDb.goals[idx] = {
      ...localDb.goals[idx],
      ...patch,
      updatedAt: nowIso()
    };
    saveLocalDb();
    return localDb.goals[idx];
  },

  async deleteGoal(id, userId) {
    if (isMongo()) {
      return Goal.findOneAndDelete({ _id: id, user: userId }).lean();
    }
    const idx = localDb.goals.findIndex(
      g => String(g._id) === String(id) && String(g.user) === String(userId)
    );
    if (idx === -1) return null;
    const [removed] = localDb.goals.splice(idx, 1);
    saveLocalDb();
    return removed;
  },

  // --- NOTES ---
  async findNotes(userId) {
    if (isMongo()) {
      return Note.find({ user: userId }).sort({ updatedAt: -1 }).lean();
    }
    return localDb.notes
      .filter(n => String(n.user) === String(userId))
      .sort((a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0));
  },

  async createNote(userId, data) {
    if (isMongo()) {
      const doc = await Note.create({ ...data, user: userId });
      return doc.toObject();
    }
    const note = {
      _id: newId(),
      user: userId,
      title: data.title,
      topic: data.topic || 'Arrays',
      content: data.content,
      complexity: data.complexity || '',
      revision: Boolean(data.revision ?? false),
      createdAt: nowIso(),
      updatedAt: nowIso()
    };
    localDb.notes.push(note);
    saveLocalDb();
    return note;
  },

  async updateNote(id, userId, patch) {
    if (isMongo()) {
      return Note.findOneAndUpdate(
        { _id: id, user: userId },
        patch,
        { new: true, runValidators: true }
      ).lean();
    }
    const idx = localDb.notes.findIndex(
      n => String(n._id) === String(id) && String(n.user) === String(userId)
    );
    if (idx === -1) return null;
    localDb.notes[idx] = {
      ...localDb.notes[idx],
      ...patch,
      updatedAt: nowIso()
    };
    saveLocalDb();
    return localDb.notes[idx];
  },

  async deleteNote(id, userId) {
    if (isMongo()) {
      return Note.findOneAndDelete({ _id: id, user: userId }).lean();
    }
    const idx = localDb.notes.findIndex(
      n => String(n._id) === String(id) && String(n.user) === String(userId)
    );
    if (idx === -1) return null;
    const [removed] = localDb.notes.splice(idx, 1);
    saveLocalDb();
    return removed;
  }
};
