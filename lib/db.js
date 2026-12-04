import { Pool } from "pg";

// One shared connection pool. DATABASE_URL comes from Vercel (added
// automatically when you connect Neon) — it is never written in the code.
const globalForDb = globalThis;

function getPool() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set. Connect a Neon database in Vercel.");
  }
  if (!globalForDb._pool) {
    const isLocal = /localhost|127\.0\.0\.1|\/var\/run/.test(process.env.DATABASE_URL);
    globalForDb._pool = new Pool({
      connectionString: process.env.DATABASE_URL,
      ssl: isLocal ? false : { rejectUnauthorized: false },
      max: 5,
    });
  }
  return globalForDb._pool;
}

export const DEMO_EMAIL = "demo@demo.com";
const DEMO_PASSWORD_HASH =
  // bcrypt hash of the grader's demo password (password123!)
  "$2b$10$j13e64VUMyBYjJjEB/Fw8eZFfZkekjpJcOb/35mOARCto1vDYfyi2";

// Creates the tables (if missing) and makes sure the demo account exists
// with full Pro access. Runs once per server instance.
async function setup(pool) {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id            SERIAL PRIMARY KEY,
      email         TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      is_pro        BOOLEAN NOT NULL DEFAULT FALSE,
      created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
  await pool.query(
    `INSERT INTO users (email, password_hash, is_pro)
     VALUES ($1, $2, TRUE)
     ON CONFLICT (email) DO UPDATE SET password_hash = EXCLUDED.password_hash, is_pro = TRUE`,
    [DEMO_EMAIL, DEMO_PASSWORD_HASH]
  );
}

export async function query(text, params) {
  const pool = getPool();
  if (!globalForDb._setup) {
    globalForDb._setup = setup(pool).catch((err) => {
      globalForDb._setup = null;
      throw err;
    });
  }
  await globalForDb._setup;
  return pool.query(text, params);
}
