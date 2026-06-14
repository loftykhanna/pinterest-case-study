import fs from 'fs';
import os from 'os';
import path from 'path';
import { v4 as uuidv4 } from 'uuid';
import type { CreatePinInput, Pin } from '@pins/types';
import { pinRepository } from '../db/pin.repository.impl';
import { getDb, resetDbForTests } from '../db/sqlite';

let tempDbPath: string | null = null;

export function setupTestDb(): void {
  teardownTestDb();
  tempDbPath = path.join(os.tmpdir(), `pins-test-${uuidv4()}.db`);
  process.env.DATABASE_PATH = tempDbPath;
  getDb();
}

export function teardownTestDb(): void {
  try {
    pinRepository.clearAll();
  } catch {
    // DB may not be initialized yet
  }
  resetDbForTests();
  if (tempDbPath && fs.existsSync(tempDbPath)) {
    fs.unlinkSync(tempDbPath);
  }
  tempDbPath = null;
  delete process.env.DATABASE_PATH;
}

export function seedTestPin(
  overrides: Partial<CreatePinInput> & { id?: string } = {},
): Pin {
  const input: CreatePinInput = {
    title: overrides.title ?? 'Test Pin',
    description: overrides.description ?? 'Test description for search',
    imageUrl: overrides.imageUrl ?? '/uploads/test.jpg',
    width: overrides.width ?? 800,
    height: overrides.height ?? 600,
  };

  const pin = pinRepository.create(input, 'demo-user-1');

  if (overrides.id && overrides.id !== pin.id) {
    const db = getDb();
    db.prepare('UPDATE pins SET id = ? WHERE id = ?').run(overrides.id, pin.id);
    return { ...pin, id: overrides.id };
  }

  return pin;
}
