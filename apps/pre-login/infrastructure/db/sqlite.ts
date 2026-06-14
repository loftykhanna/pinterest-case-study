import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

let db: Database.Database | null = null;

export function resetDbForTests(): void {
  if (db) {
    db.close();
    db = null;
  }
}

export function getDb(): Database.Database {
  if (db) return db;

  const dbPath =
    process.env.DATABASE_PATH ??
    path.join(process.cwd(), 'data', 'pins.db');

  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  db = new Database(dbPath);
  db.pragma('journal_mode = WAL');
  initializeSchema(db);
  return db;
}

function initializeSchema(database: Database.Database) {
  database.exec(`
    CREATE TABLE IF NOT EXISTS pins (
      id TEXT PRIMARY KEY,
      image_url TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      tags TEXT NOT NULL DEFAULT '',
      width INTEGER NOT NULL,
      height INTEGER NOT NULL,
      user_id TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_pins_created_at ON pins(created_at DESC);
  `);

  database.exec(`
    CREATE VIRTUAL TABLE IF NOT EXISTS pins_fts USING fts5(
      id UNINDEXED,
      title,
      description,
      tags,
      content='pins',
      content_rowid='rowid'
    );

    CREATE TRIGGER IF NOT EXISTS pins_ai AFTER INSERT ON pins BEGIN
      INSERT INTO pins_fts(rowid, id, title, description, tags)
      VALUES (new.rowid, new.id, new.title, new.description, new.tags);
    END;

    CREATE TRIGGER IF NOT EXISTS pins_ad AFTER DELETE ON pins BEGIN
      INSERT INTO pins_fts(pins_fts, rowid, id, title, description, tags)
      VALUES ('delete', old.rowid, old.id, old.title, old.description, old.tags);
    END;

    CREATE TRIGGER IF NOT EXISTS pins_au AFTER UPDATE ON pins BEGIN
      INSERT INTO pins_fts(pins_fts, rowid, id, title, description, tags)
      VALUES ('delete', old.rowid, old.id, old.title, old.description, old.tags);
      INSERT INTO pins_fts(rowid, id, title, description, tags)
      VALUES (new.rowid, new.id, new.title, new.description, new.tags);
    END;
  `);

  const ftsCount = database
    .prepare('SELECT COUNT(*) as count FROM pins_fts')
    .get() as { count: number };

  const pinCount = database
    .prepare('SELECT COUNT(*) as count FROM pins')
    .get() as { count: number };

  if (pinCount.count > 0 && ftsCount.count === 0) {
    database.exec(`
      INSERT INTO pins_fts(rowid, id, title, description, tags)
      SELECT rowid, id, title, description, tags FROM pins;
    `);
  }
}
