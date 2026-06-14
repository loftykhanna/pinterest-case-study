import type { CreatePinInput, Pin, SearchResponse } from '@pins/types';
import { v4 as uuidv4 } from 'uuid';
import type { PinRepository } from '@/domain/repositories/pin.repository';
import { getDb } from './sqlite';

type PinRow = {
  id: string;
  image_url: string;
  title: string;
  description: string;
  tags: string;
  width: number;
  height: number;
  user_id: string | null;
  created_at: string;
};

function rowToPin(row: PinRow): Pin {
  return {
    id: row.id,
    imageUrl: row.image_url,
    title: row.title,
    description: row.description,
    tags: row.tags,
    width: row.width,
    height: row.height,
    userId: row.user_id ?? undefined,
    createdAt: row.created_at,
  };
}

export class SqlitePinRepository implements PinRepository {
  findAllUserPins(): Pin[] {
    const db = getDb();
    const rows = db
      .prepare('SELECT * FROM pins ORDER BY created_at DESC')
      .all() as PinRow[];
    return rows.map(rowToPin);
  }

  searchLocal(query: string, limit: number): Pin[] {
    const result = this.search(query, null, limit);
    return result.pins;
  }

  findById(id: string): Pin | null {
    const db = getDb();
    const row = db
      .prepare('SELECT * FROM pins WHERE id = ?')
      .get(id) as PinRow | undefined;

    return row ? rowToPin(row) : null;
  }

  findAll(cursor: string | null, limit: number): SearchResponse {
    const db = getDb();
    let rows: PinRow[];

    if (cursor) {
      rows = db
        .prepare(
          `SELECT * FROM pins
           WHERE rowid < (SELECT rowid FROM pins WHERE id = ?)
           ORDER BY rowid DESC
           LIMIT ?`,
        )
        .all(cursor, limit + 1) as PinRow[];
    } else {
      rows = db
        .prepare('SELECT * FROM pins ORDER BY rowid DESC LIMIT ?')
        .all(limit + 1) as PinRow[];
    }

    const hasMore = rows.length > limit;
    const pins = rows.slice(0, limit).map(rowToPin);

    return {
      pins,
      nextCursor: hasMore ? pins[pins.length - 1]?.id ?? null : null,
    };
  }

  search(query: string, cursor: string | null, limit: number): SearchResponse {
    if (!query.trim()) {
      return this.findAll(cursor, limit);
    }

    const db = getDb();
    const ftsQuery = query
      .trim()
      .split(/\s+/)
      .map((t) => `"${t}"*`)
      .join(' ');

    let rows: PinRow[];

    if (cursor) {
      rows = db
        .prepare(
          `SELECT p.* FROM pins p
           INNER JOIN pins_fts fts ON p.rowid = fts.rowid
           WHERE pins_fts MATCH ?
           AND p.rowid < (SELECT rowid FROM pins WHERE id = ?)
           ORDER BY p.rowid DESC
           LIMIT ?`,
        )
        .all(ftsQuery, cursor, limit + 1) as PinRow[];
    } else {
      rows = db
        .prepare(
          `SELECT p.* FROM pins p
           INNER JOIN pins_fts fts ON p.rowid = fts.rowid
           WHERE pins_fts MATCH ?
           ORDER BY p.rowid DESC
           LIMIT ?`,
        )
        .all(ftsQuery, limit + 1) as PinRow[];
    }

    const hasMore = rows.length > limit;
    const pins = rows.slice(0, limit).map(rowToPin);

    return {
      pins,
      nextCursor: hasMore ? pins[pins.length - 1]?.id ?? null : null,
    };
  }

  getSuggestions(query: string, limit: number): string[] {
    if (!query.trim()) return [];

    const db = getDb();
    const prefix = query.trim().toLowerCase();

    const rows = db
      .prepare(
        `SELECT DISTINCT title FROM pins
         WHERE LOWER(title) LIKE ? OR LOWER(description) LIKE ? OR LOWER(tags) LIKE ?
         LIMIT ?`,
      )
      .all(`%${prefix}%`, `%${prefix}%`, `%${prefix}%`, limit * 2) as {
      title: string;
    }[];

    const suggestions = new Set<string>();
    for (const row of rows) {
      if (suggestions.size >= limit) break;
      suggestions.add(row.title);
    }

    return Array.from(suggestions).slice(0, limit);
  }

  create(input: CreatePinInput, userId: string): Pin {
    const db = getDb();
    const id = uuidv4();
    const now = new Date().toISOString();

    db.prepare(
      `INSERT INTO pins (id, image_url, title, description, tags, width, height, user_id, created_at)
       VALUES (?, ?, ?, ?, '', ?, ?, ?, ?)`,
    ).run(
      id,
      input.imageUrl,
      input.title,
      input.description,
      input.width,
      input.height,
      userId,
      now,
    );

    return {
      id,
      imageUrl: input.imageUrl,
      title: input.title,
      description: input.description,
      tags: '',
      width: input.width,
      height: input.height,
      userId,
      createdAt: now,
    };
  }

  insertMany(pins: Omit<Pin, 'createdAt'>[]): void {
    const db = getDb();
    const insert = db.prepare(
      `INSERT OR REPLACE INTO pins (id, image_url, title, description, tags, width, height, user_id, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
    );

    const tx = db.transaction((items: Omit<Pin, 'createdAt'>[]) => {
      for (const pin of items) {
        insert.run(
          pin.id,
          pin.imageUrl,
          pin.title,
          pin.description,
          pin.tags,
          pin.width,
          pin.height,
          pin.userId ?? null,
        );
      }
    });

    tx(pins);
  }

  clearAll(): void {
    const db = getDb();
    db.exec('DELETE FROM pins');
    db.exec("INSERT INTO pins_fts(pins_fts) VALUES('delete-all')");
  }
}

export const pinRepository = new SqlitePinRepository();
