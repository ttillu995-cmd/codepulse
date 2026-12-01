const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  currentStreak: { type: Number, default: 0 },
  longestStreak: { type: Number, default: 0 }
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

const problemSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true },
  url: { type: String, default: '', trim: true },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'], default: 'Medium' },
  topic: { type: String, required: true, trim: true },
  status: { type: String, enum: ['Solved', 'Attempted', 'Revision Needed'], default: 'Solved' },
  approach: { type: String, default: '' },
  complexity: { type: String, default: '' },
  timeSpentMinutes: { type: Number, default: 30, min: 0 },
  solvedDate: { type: String, required: true } // YYYY-MM-DD
}, { timestamps: true });

const topicSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  name: { type: String, required: true, trim: true },
  status: { type: String, enum: ['Not Started', 'In Progress', 'Completed'], default: 'Not Started' },
  easy: { type: Number, default: 0, min: 0 },
  medium: { type: Number, default: 0, min: 0 },
  hard: { type: Number, default: 0, min: 0 },
  target: { type: Number, default: 20, min: 1 },
  notes: { type: String, default: '' }
}, { timestamps: true });

const goalSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true },
  target: { type: Number, default: 1, min: 1 },
  current: { type: Number, default: 0, min: 0 },
  completed: { type: Boolean, default: false }
}, { timestamps: true });

const noteSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true },
  topic: { type: String, default: 'Arrays' },
  content: { type: String, required: true },
  complexity: { type: String, default: '' },
  revision: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = {
  User: mongoose.models.User || mongoose.model('User', userSchema),
  Problem: mongoose.models.Problem || mongoose.model('Problem', problemSchema),
  Topic: mongoose.models.Topic || mongoose.model('Topic', topicSchema),
  Goal: mongoose.models.Goal || mongoose.model('Goal', goalSchema),
  Note: mongoose.models.Note || mongoose.model('Note', noteSchema)
};
