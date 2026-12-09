// MySQL connection pool.
// A pool keeps several connections open and reuses them, which is faster
// and safer than opening a new connection for every request.
const mysql = require('mysql2/promise');
const DEMO_DATABASE = 'rattlertech_demo';
const database = process.env.DB_NAME || DEMO_DATABASE;

if (database !== DEMO_DATABASE) {
  throw new Error(`This app only connects to its synthetic demo database (${DEMO_DATABASE})`);
}

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database,
  waitForConnections: true,
  connectionLimit: 10,
  dateStrings: true, // return DATETIME/TIMESTAMP as strings, e.g. "2026-11-15 10:30:00"
});

async function testConnection() {
  const conn = await pool.getConnection();
  await conn.ping();
  conn.release();
}

module.exports = { pool, testConnection };
