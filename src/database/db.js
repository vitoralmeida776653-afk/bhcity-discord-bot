const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const fs = require('fs');
const path = require('path');
const config = require('../config');

let dbInstance = null;

async function getDb() {
  if (dbInstance) return dbInstance;

  const dir = path.dirname(config.dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  dbInstance = await open({
    filename: config.dbPath,
    driver: sqlite3.Database
  });

  await dbInstance.exec(`PRAGMA journal_mode = WAL;`);
  await dbInstance.exec(`
    CREATE TABLE IF NOT EXISTS registrations (
      user_id TEXT PRIMARY KEY,
      character_name TEXT NOT NULL,
      character_age TEXT NOT NULL,
      roblox_username TEXT NOT NULL,
      rp_experience TEXT NOT NULL,
      character_bio TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS tickets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      channel_id TEXT UNIQUE NOT NULL,
      user_id TEXT NOT NULL,
      ticket_type TEXT NOT NULL,
      status TEXT DEFAULT 'OPEN',
      closed_by TEXT,
      closed_at DATETIME,
      transcript TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS corp_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      protocol TEXT UNIQUE NOT NULL,
      user_id TEXT NOT NULL,
      character_name TEXT NOT NULL,
      roblox_username TEXT NOT NULL,
      corporation TEXT NOT NULL,
      desired_rank TEXT NOT NULL,
      reason TEXT NOT NULL,
      status TEXT DEFAULT 'PENDING',
      reviewed_by TEXT,
      review_note TEXT,
      message_id TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      reviewed_at DATETIME
    );

    CREATE TABLE IF NOT EXISTS corp_members (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      corporation TEXT NOT NULL,
      rank_name TEXT NOT NULL,
      rank_level INTEGER NOT NULL,
      unit_name TEXT,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, corporation)
    );

    CREATE TABLE IF NOT EXISTS corp_history (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id TEXT NOT NULL,
      corporation TEXT NOT NULL,
      action TEXT NOT NULL,
      previous_rank TEXT,
      new_rank TEXT,
      reason TEXT,
      executed_by TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      protocol TEXT UNIQUE NOT NULL,
      reporter_id TEXT NOT NULL,
      reporter_name TEXT NOT NULL,
      accused_name TEXT NOT NULL,
      accused_corp TEXT,
      accused_rank TEXT,
      description TEXT NOT NULL,
      occurrence_date TEXT,
      evidence TEXT,
      status TEXT DEFAULT 'RECEBIDA',
      assigned_to TEXT,
      internal_notes TEXT,
      result_text TEXT,
      message_id TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS influencers (
      user_id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      discord_tag TEXT,
      roblox_username TEXT NOT NULL,
      platform TEXT NOT NULL,
      profile_link TEXT NOT NULL,
      followers TEXT NOT NULL,
      content_type TEXT NOT NULL,
      reason TEXT NOT NULL,
      protocol TEXT UNIQUE,
      status TEXT DEFAULT 'PENDING',
      ref_code TEXT UNIQUE,
      referrals_count INTEGER DEFAULT 0,
      joined_at DATETIME,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS influencer_referrals (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      influencer_id TEXT NOT NULL,
      referred_user_id TEXT UNIQUE NOT NULL,
      ref_code TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS panels (
      panel_key TEXT PRIMARY KEY,
      channel_id TEXT NOT NULL,
      message_id TEXT NOT NULL,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      category TEXT NOT NULL,
      actor_id TEXT,
      target_id TEXT,
      details TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
  `);

  return dbInstance;
}

module.exports = { getDb };
