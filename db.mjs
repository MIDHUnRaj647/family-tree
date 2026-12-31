import { mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import pg from 'pg';

const { Pool } = pg;

/**
 * Convert `?` positional placeholders to PostgreSQL `$1, $2, ...` placeholders
 * while leaving `?` inside single-quoted string literals untouched.
 */
function toPgPlaceholders(sql) {
  let index = 0;
  let out = '';
  let inString = false;
  for (let i = 0; i < sql.length; i++) {
    const ch = sql[i];
    if (ch === "'") {
      if (inString && sql[i + 1] === "'") {
        out += "''";
        i++;
        continue;
      }
      inString = !inString;
      out += ch;
    } else if (ch === '?' && !inString) {
      index++;
      out += '$' + index;
    } else {
      out += ch;
    }
  }
  return out;
}

function resolveClient(env) {
  const explicit = (env.DB_CLIENT || '').trim().toLowerCase();
  if (explicit === 'postgres' || explicit === 'postgresql' || explicit === 'pg') return 'postgres';
  if (explicit === 'sqlite') return 'sqlite';
  if (explicit) throw new Error(`Unsupported DB_CLIENT "${env.DB_CLIENT}". Use "sqlite" or "postgres".`);
  if (env.DATABASE_URL && /^postgres(?:ql)?:\/\//i.test(env.DATABASE_URL.trim())) return 'postgres';
  return 'sqlite';
}

function buildSchema(client) {
  const int64 = client === 'postgres' ? 'BIGINT' : 'INTEGER';
  const binary = client === 'postgres' ? 'BYTEA' : 'BLOB';
  return `
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      password TEXT NOT NULL,
      verified INTEGER NOT NULL,
      plan TEXT NOT NULL DEFAULT 'free',
      has_pack INTEGER NOT NULL DEFAULT 0,
      stripe_customer TEXT UNIQUE,
      razorpay_subscription_id TEXT,
      google_id TEXT UNIQUE,
      plan_updated_at ${int64},
      plan_renews_at ${int64},
      billing_cycle TEXT NOT NULL DEFAULT 'monthly',
      billing_amount INTEGER
    );
    CREATE TABLE IF NOT EXISTS sessions (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      expires ${int64} NOT NULL
    );
    CREATE TABLE IF NOT EXISTS tokens (
      token TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      kind TEXT NOT NULL,
      expires ${int64} NOT NULL,
      UNIQUE(user_id, kind)
    );
    CREATE TABLE IF NOT EXISTS trees (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      share_token TEXT,
      share_expires ${int64},
      me_member_id TEXT,
      created_at ${int64} NOT NULL
    );
    CREATE TABLE IF NOT EXISTS members (
      id TEXT PRIMARY KEY,
      tree_id TEXT NOT NULL REFERENCES trees(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      birth TEXT NOT NULL,
      death TEXT NOT NULL,
      address TEXT NOT NULL,
      note TEXT NOT NULL,
      parent_id TEXT REFERENCES members(id) ON DELETE SET NULL,
      other_parent_id TEXT REFERENCES members(id) ON DELETE SET NULL,
      spouse_id TEXT REFERENCES members(id) ON DELETE SET NULL,
      gender TEXT NOT NULL DEFAULT '',
      house_name TEXT NOT NULL DEFAULT '',
      anniversary TEXT NOT NULL DEFAULT '',
      nakshatra TEXT NOT NULL DEFAULT '',
      occupation TEXT NOT NULL DEFAULT '',
      phone TEXT NOT NULL DEFAULT '',
      created_at ${int64} NOT NULL
    );
    CREATE TABLE IF NOT EXISTS photos (
      id TEXT PRIMARY KEY,
      member_id TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
      created_at ${int64} NOT NULL,
      bytes ${binary} NOT NULL
    );
    CREATE TABLE IF NOT EXISTS tree_invites (
      token TEXT PRIMARY KEY,
      tree_id TEXT NOT NULL REFERENCES trees(id) ON DELETE CASCADE,
      role TEXT NOT NULL DEFAULT 'viewer',
      label TEXT NOT NULL DEFAULT '',
      created_by TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at ${int64} NOT NULL,
      expires ${int64} NOT NULL
    );
    CREATE TABLE IF NOT EXISTS tree_collaborators (
      tree_id TEXT NOT NULL REFERENCES trees(id) ON DELETE CASCADE,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      role TEXT NOT NULL DEFAULT 'viewer',
      me_member_id TEXT,
      created_at ${int64} NOT NULL,
      PRIMARY KEY (tree_id, user_id)
    );
    CREATE TABLE IF NOT EXISTS claim_links (
      token TEXT PRIMARY KEY,
      tree_id TEXT NOT NULL REFERENCES trees(id) ON DELETE CASCADE,
      member_id TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
      created_by TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      created_at ${int64} NOT NULL,
      expires ${int64} NOT NULL
    );
    CREATE TABLE IF NOT EXISTS profile_claims (
      id TEXT PRIMARY KEY,
      tree_id TEXT NOT NULL REFERENCES trees(id) ON DELETE CASCADE,
      member_id TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
      submitted_by TEXT NOT NULL DEFAULT '',
      payload TEXT NOT NULL,
      photo_bytes ${binary},
      status TEXT NOT NULL DEFAULT 'pending',
      created_at ${int64} NOT NULL
    );
    CREATE TABLE IF NOT EXISTS memories (
      id TEXT PRIMARY KEY,
      tree_id TEXT NOT NULL REFERENCES trees(id) ON DELETE CASCADE,
      member_id TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
      caption TEXT NOT NULL DEFAULT '',
      year TEXT NOT NULL DEFAULT '',
      created_at ${int64} NOT NULL,
      bytes ${binary} NOT NULL
    );
    CREATE TABLE IF NOT EXISTS voice_stories (
      id TEXT PRIMARY KEY,
      tree_id TEXT NOT NULL REFERENCES trees(id) ON DELETE CASCADE,
      member_id TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
      title TEXT NOT NULL DEFAULT '',
      transcript TEXT NOT NULL DEFAULT '',
      mime TEXT NOT NULL,
      duration_sec INTEGER NOT NULL DEFAULT 0,
      created_at ${int64} NOT NULL,
      bytes ${binary} NOT NULL
    );
    CREATE TABLE IF NOT EXISTS tributes (
      id TEXT PRIMARY KEY,
      tree_id TEXT NOT NULL REFERENCES trees(id) ON DELETE CASCADE,
      member_id TEXT NOT NULL REFERENCES members(id) ON DELETE CASCADE,
      author_name TEXT NOT NULL,
      author_id TEXT REFERENCES users(id) ON DELETE SET NULL,
      message TEXT NOT NULL,
      created_at ${int64} NOT NULL
    );
    CREATE INDEX IF NOT EXISTS tree_owner ON trees(user_id);
    CREATE INDEX IF NOT EXISTS member_tree ON members(tree_id);
    CREATE INDEX IF NOT EXISTS photo_member ON photos(member_id);
    CREATE INDEX IF NOT EXISTS session_owner ON sessions(user_id);
    CREATE INDEX IF NOT EXISTS collab_user ON tree_collaborators(user_id);
    CREATE INDEX IF NOT EXISTS claim_tree ON profile_claims(tree_id, status);
    CREATE INDEX IF NOT EXISTS memory_member ON memories(member_id);
    CREATE INDEX IF NOT EXISTS voice_member ON voice_stories(member_id);
    CREATE INDEX IF NOT EXISTS tribute_member ON tributes(member_id);
    CREATE TABLE IF NOT EXISTS rate_limits (
      key TEXT PRIMARY KEY,
      hits INTEGER NOT NULL,
      expires ${int64} NOT NULL
    );
    CREATE TABLE IF NOT EXISTS email_otps (
      email TEXT PRIMARY KEY,
      code_hash TEXT NOT NULL,
      name TEXT NOT NULL DEFAULT '',
      attempts INTEGER NOT NULL DEFAULT 0,
      created_at ${int64} NOT NULL,
      expires ${int64} NOT NULL
    );
    CREATE TABLE IF NOT EXISTS processed_payments (
      payment_id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      tier TEXT NOT NULL,
      created_at ${int64} NOT NULL
    );
    CREATE TABLE IF NOT EXISTS beta_signups (
      id TEXT PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL DEFAULT '',
      device_note TEXT NOT NULL DEFAULT '',
      created_at ${int64} NOT NULL
    );
  `;
}

/**
 * Create and initialize the configured database connection (SQLite or PostgreSQL).
 */
export async function createDatabase(env = process.env) {
  const client = resolveClient(env);

  if (client === 'postgres') {
    const connectionString = (env.DATABASE_URL || '').trim();
    if (!connectionString) {
      throw new Error('DATABASE_URL is required when DB_CLIENT is set to "postgres".');
    }
    const useSsl = env.DB_SSL === 'true' || env.DB_SSL === 'require' || /sslmode=require/i.test(connectionString);
    const pool = new Pool({
      connectionString,
      max: Number(env.DB_POOL_MAX || 10),
      idleTimeoutMillis: Number(env.DB_IDLE_TIMEOUT_MS || 30_000),
      connectionTimeoutMillis: Number(env.DB_CONNECTION_TIMEOUT_MS || 5_000),
      ssl: useSsl ? { rejectUnauthorized: env.DB_SSL_REJECT_UNAUTHORIZED === 'true' } : undefined
    });

    const wrap = runner => ({
      async get(sql, ...params) {
        const res = await runner.query(toPgPlaceholders(sql), params);
        return res.rows[0];
      },
      async all(sql, ...params) {
        const res = await runner.query(toPgPlaceholders(sql), params);
        return res.rows;
      },
      async run(sql, ...params) {
        const res = await runner.query(toPgPlaceholders(sql), params);
        return { changes: res.rowCount ?? 0 };
      }
    });

    const base = wrap(pool);
    await pool.query(buildSchema('postgres'));
    await pool.query(`
      ALTER TABLE users ADD COLUMN IF NOT EXISTS google_id TEXT UNIQUE;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS has_pack INTEGER NOT NULL DEFAULT 0;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS razorpay_subscription_id TEXT;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS plan_updated_at BIGINT;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS plan_renews_at BIGINT;
      ALTER TABLE users ADD COLUMN IF NOT EXISTS billing_cycle TEXT NOT NULL DEFAULT 'monthly';
      ALTER TABLE users ADD COLUMN IF NOT EXISTS billing_amount INTEGER;
      ALTER TABLE voice_stories ADD COLUMN IF NOT EXISTS transcript TEXT NOT NULL DEFAULT '';
      ALTER TABLE trees ADD COLUMN IF NOT EXISTS share_token TEXT UNIQUE;
      ALTER TABLE trees ADD COLUMN IF NOT EXISTS share_expires BIGINT;
      ALTER TABLE trees ADD COLUMN IF NOT EXISTS me_member_id TEXT;
      ALTER TABLE members ADD COLUMN IF NOT EXISTS spouse_id TEXT REFERENCES members(id) ON DELETE SET NULL;
      ALTER TABLE members ADD COLUMN IF NOT EXISTS gender TEXT NOT NULL DEFAULT '';
      ALTER TABLE members ADD COLUMN IF NOT EXISTS house_name TEXT NOT NULL DEFAULT '';
      ALTER TABLE members ADD COLUMN IF NOT EXISTS anniversary TEXT NOT NULL DEFAULT '';
      ALTER TABLE members ADD COLUMN IF NOT EXISTS nakshatra TEXT NOT NULL DEFAULT '';
      ALTER TABLE members ADD COLUMN IF NOT EXISTS occupation TEXT NOT NULL DEFAULT '';
      ALTER TABLE members ADD COLUMN IF NOT EXISTS phone TEXT NOT NULL DEFAULT '';
    `);

    return {
      client: 'postgres',
      target: 'postgresql pool',
      ...base,
      async transaction(callback) {
        const conn = await pool.connect();
        try {
          await conn.query('BEGIN');
          const result = await callback(wrap(conn));
          await conn.query('COMMIT');
          return result;
        } catch (error) {
          await conn.query('ROLLBACK').catch(() => {});
          throw error;
        } finally {
          conn.release();
        }
      },
      async healthCheck() {
        await pool.query('SELECT 1');
        return { ok: true, client: 'postgres' };
      },
      async close() {
        await pool.end();
      }
    };
  }

  // Default: SQLite (Node built-in node:sqlite in WAL mode)
  const dataDir = resolve(env.DATA_DIR || './data');
  await mkdir(dataDir, { recursive: true });
  const dbPath = join(dataDir, env.SQLITE_FILE || 'kinfolk.sqlite');
  const sqlite = new DatabaseSync(dbPath, { timeout: 5000 });
  sqlite.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;
  `);
  sqlite.exec(buildSchema('sqlite'));
  const userCols = new Set(sqlite.prepare('PRAGMA table_info(users)').all().map(col => col.name));
  if (!userCols.has('google_id')) {
    sqlite.exec('ALTER TABLE users ADD COLUMN google_id TEXT');
    sqlite.exec('CREATE UNIQUE INDEX IF NOT EXISTS user_google_id ON users(google_id) WHERE google_id IS NOT NULL');
  }
  if (!userCols.has('has_pack')) {
    sqlite.exec('ALTER TABLE users ADD COLUMN has_pack INTEGER NOT NULL DEFAULT 0');
  }
  if (!userCols.has('razorpay_subscription_id')) {
    sqlite.exec('ALTER TABLE users ADD COLUMN razorpay_subscription_id TEXT');
  }
  if (!userCols.has('plan_updated_at')) {
    sqlite.exec('ALTER TABLE users ADD COLUMN plan_updated_at INTEGER');
  }
  if (!userCols.has('plan_renews_at')) {
    sqlite.exec('ALTER TABLE users ADD COLUMN plan_renews_at INTEGER');
  }
  if (!userCols.has('billing_cycle')) {
    sqlite.exec("ALTER TABLE users ADD COLUMN billing_cycle TEXT NOT NULL DEFAULT 'monthly'");
  }
  if (!userCols.has('billing_amount')) {
    sqlite.exec('ALTER TABLE users ADD COLUMN billing_amount INTEGER');
  }
  const voiceCols = new Set(sqlite.prepare('PRAGMA table_info(voice_stories)').all().map(col => col.name));
  if (!voiceCols.has('transcript')) {
    sqlite.exec("ALTER TABLE voice_stories ADD COLUMN transcript TEXT NOT NULL DEFAULT ''");
  }
  const treeCols = new Set(sqlite.prepare('PRAGMA table_info(trees)').all().map(col => col.name));
  if (!treeCols.has('share_token')) {
    sqlite.exec('ALTER TABLE trees ADD COLUMN share_token TEXT');
    sqlite.exec('CREATE UNIQUE INDEX IF NOT EXISTS tree_share_token ON trees(share_token) WHERE share_token IS NOT NULL');
  }
  if (!treeCols.has('share_expires')) {
    sqlite.exec('ALTER TABLE trees ADD COLUMN share_expires INTEGER');
  }
  if (!treeCols.has('me_member_id')) {
    sqlite.exec('ALTER TABLE trees ADD COLUMN me_member_id TEXT');
  }
  const memberCols = new Set(sqlite.prepare('PRAGMA table_info(members)').all().map(col => col.name));
  if (!memberCols.has('spouse_id')) {
    sqlite.exec('ALTER TABLE members ADD COLUMN spouse_id TEXT REFERENCES members(id) ON DELETE SET NULL');
  }
  if (!memberCols.has('gender')) {
    sqlite.exec("ALTER TABLE members ADD COLUMN gender TEXT NOT NULL DEFAULT ''");
  }
  for (const col of ['house_name', 'anniversary', 'nakshatra', 'occupation', 'phone']) {
    if (!memberCols.has(col)) {
      sqlite.exec(`ALTER TABLE members ADD COLUMN ${col} TEXT NOT NULL DEFAULT ''`);
    }
  }

  const ops = {
    async get(sql, ...params) {
      return sqlite.prepare(sql).get(...params);
    },
    async all(sql, ...params) {
      return sqlite.prepare(sql).all(...params);
    },
    async run(sql, ...params) {
      const res = sqlite.prepare(sql).run(...params);
      return { changes: Number(res.changes ?? 0) };
    }
  };

  // Serialize async transactions on the single SQLite connection
  let txQueue = Promise.resolve();

  return {
    client: 'sqlite',
    target: dbPath,
    ...ops,
    transaction(callback) {
      const runTx = txQueue.then(async () => {
        sqlite.exec('BEGIN IMMEDIATE');
        try {
          const result = await callback(ops);
          sqlite.exec('COMMIT');
          return result;
        } catch (error) {
          sqlite.exec('ROLLBACK');
          throw error;
        }
      });
      txQueue = runTx.catch(() => {});
      return runTx;
    },
    async healthCheck() {
      sqlite.prepare('SELECT 1').get();
      return { ok: true, client: 'sqlite' };
    },
    async close() {
      sqlite.close();
    }
  };
}
