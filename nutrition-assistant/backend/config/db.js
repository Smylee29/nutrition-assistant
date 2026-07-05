/**
 * config/db.js
 * ─────────────────────────────────────────────────────────────
 * SMART DUAL-DATABASE FALLBACK CONNECTION
 *
 * Priority order:
 *   1. MongoDB Atlas  (MONGO_URI in .env)
 *   2. Local MongoDB  (mongodb://127.0.0.1:27017/nutrition_assistant)
 *   3. In-Memory DB   (mongodb-memory-server — zero install needed)
 *
 * The app NEVER crashes due to a DB connection issue.
 *
 * For mongodb-memory-server to work, it must download a MongoDB binary
 * on first run (requires internet access). Set MONGOMS_VERSION in your
 * .env to pin a specific version, e.g. MONGOMS_VERSION=7.0.14
 * ─────────────────────────────────────────────────────────────
 */

const mongoose = require('mongoose');

// Lazy-load MongoMemoryServer so it doesn't slow down production starts
let MongoMemoryServer;

const MONGO_OPTIONS = {
  serverSelectionTimeoutMS: 5000,   // Give Atlas 5 s to respond
  connectTimeoutMS: 8000,
  socketTimeoutMS: 45000,
};

/** Try connecting with a given URI, return true on success */
async function tryConnect(uri, label) {
  try {
    console.log(`[DB] Attempting ${label} connection…`);
    await mongoose.connect(uri, MONGO_OPTIONS);
    console.log(`[DB] ✅ Connected via ${label}: ${uri.replace(/\/\/.*@/, '//***@')}`);
    return true;
  } catch (err) {
    console.warn(`[DB] ⚠️  ${label} failed: ${err.message}`);
    return false;
  }
}

/** Spin up an in-memory MongoDB instance as the final fallback */
async function startInMemoryDB() {
  try {
    if (!MongoMemoryServer) {
      ({ MongoMemoryServer } = require('mongodb-memory-server'));
    }

    // Pin a stable binary version. Override via MONGOMS_VERSION env var.
    const version = process.env.MONGOMS_VERSION || '7.0.14';
    console.log(`[DB] Starting In-Memory MongoDB (binary version: ${version})…`);
    console.log('[DB] ℹ️  First run downloads the binary (~70MB). Please wait…');

    const mongod = await MongoMemoryServer.create({
      instance: { dbName: 'nutrition_assistant' },
      binary: { version },
    });

    const uri = mongod.getUri();
    await mongoose.connect(uri, MONGO_OPTIONS);
    console.log('[DB] ✅ In-Memory MongoDB running at:', uri);
    console.log('[DB] ⚠️  Data will NOT persist after server restart (in-memory mode).');
    console.log('[DB] 💡 To persist data: install MongoDB locally or set MONGO_URI in .env');

    // Graceful shutdown — stop the in-memory server when Node exits
    const shutdown = async () => {
      console.log('\n[DB] Shutting down in-memory MongoDB…');
      await mongoose.disconnect();
      await mongod.stop();
      process.exit(0);
    };
    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
    return true;
  } catch (err) {
    console.error('[DB] ❌ In-Memory MongoDB failed:', err.message);
    console.error('[DB] ─────────────────────────────────────────────────────');
    console.error('[DB] TROUBLESHOOTING:');
    console.error('[DB]   1. Set MONGO_URI in .env (MongoDB Atlas recommended)');
    console.error('[DB]   2. Install MongoDB locally: https://www.mongodb.com/try/download/community');
    console.error('[DB]   3. Ensure internet access for mongodb-memory-server binary download');
    console.error('[DB]   4. Try: MONGOMS_VERSION=6.0.14 npm run dev');
    console.error('[DB] ─────────────────────────────────────────────────────');
    return false;
  }
}

const connectDB = async () => {
  // ── Strategy 0: Force local fallback via env flag ──────────
  if (process.env.USE_LOCAL_FALLBACK === 'true') {
    console.log('[DB] USE_LOCAL_FALLBACK=true — skipping Atlas.');
    const localUri = process.env.LOCAL_MONGO_URI || 'mongodb://127.0.0.1:27017/nutrition_assistant';
    const ok = await tryConnect(localUri, 'Local MongoDB (forced)');
    if (!ok) await startInMemoryDB();
    return;
  }

  // ── Strategy 1: MongoDB Atlas ───────────────────────────────
  const atlasUri = process.env.MONGO_URI;
  if (atlasUri && !atlasUri.includes('yourUser') && !atlasUri.includes('placeholder')) {
    const ok = await tryConnect(atlasUri, 'MongoDB Atlas');
    if (ok) return;
  } else {
    console.warn('[DB] MONGO_URI not configured or still shows placeholder — skipping Atlas.');
  }

  // ── Strategy 2: Local MongoDB ───────────────────────────────
  const localUri = process.env.LOCAL_MONGO_URI || 'mongodb://127.0.0.1:27017/nutrition_assistant';
  const localOk = await tryConnect(localUri, 'Local MongoDB (127.0.0.1)');
  if (localOk) return;

  // ── Strategy 3: In-Memory MongoDB (last resort) ─────────────
  console.log('[DB] Falling back to In-Memory MongoDB…');
  await startInMemoryDB();
};

module.exports = connectDB;
