const dns = require('dns');
try {
  // Prefer reliable public DNS for MongoDB SRV resolution when supported
  dns.setServers(['1.1.1.1', '1.0.0.1']);
} catch {
  // Ignore if environment restricts DNS overrides
}

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { PORT } = require('./src/config');
const store = require('./src/services/store');

const authRoutes = require('./src/routes/auth');
const dashboardRoutes = require('./src/routes/dashboard');
const problemRoutes = require('./src/routes/problems');
const topicRoutes = require('./src/routes/topics');
const goalRoutes = require('./src/routes/goals');
const noteRoutes = require('./src/routes/notes');

const app = express();

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    ok: true,
    service: 'CodePulse API',
    db: store.getMode(),
    health: '/api/health',
    frontendUrl: 'http://localhost:5173'
  });
});

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    db: store.getMode(),
    timestamp: new Date().toISOString()
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/problems', problemRoutes);
app.use('/api/topics', topicRoutes);
app.use('/api/goals', goalRoutes);
app.use('/api/notes', noteRoutes);

app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

const startServer = async () => {
  const mode = await store.init(process.env.MONGO_URI);
  const server = app.listen(PORT, () => {
    console.log(`CodePulse backend running on http://localhost:${PORT} (storage: ${mode})`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${PORT} is already in use. Stop the other process using port ${PORT} or set a different PORT in .env.`);
      process.exit(1);
    }
    throw err;
  });
};

if (require.main === module) {
  startServer();
}

module.exports = { app, startServer };
