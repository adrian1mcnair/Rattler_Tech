// RattlerTech backend entry point
require('dotenv').config({ quiet: true });
const express = require('express');
const cors = require('cors');
const { pool, testConnection } = require('./config/db');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();
const PORT = Number(process.env.PORT) || 5001;
const ALLOWED_ORIGINS = new Set([
  'http://localhost:5173',
  'http://127.0.0.1:5173'
]);

// Middleware
app.use(cors({
  origin(origin, callback) {
    callback(null, !origin || ALLOWED_ORIGINS.has(origin));
  },
}));
app.use(express.json());  // parses JSON request bodies into req.body

// Health check - confirms the server AND the database are up
app.get('/api/health', async (req, res) => {
  await pool.query('SELECT 1');
  res.json({ status: 'ok', database: 'connected' });
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/tickets', require('./routes/tickets'));
app.use('/api/stats', require('./routes/stats'));

// 404 + error handling (must come after the routes)
app.use(notFound);
app.use(errorHandler);

async function start() {
  await testConnection();
  console.log('Connected to MySQL database:', process.env.DB_NAME || 'rattlertech_demo');
  return app.listen(PORT, '127.0.0.1', () => {
    console.log(`RattlerTech API running at http://127.0.0.1:${PORT}`);
  });
}

if (require.main === module) {
  start().catch((err) => {
    console.error('Could not connect to MySQL:', err.message);
    console.error('Check your .env settings and that MySQL is running (then run: npm run db:init).');
    process.exitCode = 1;
  });
}

module.exports = { app, pool, start };
