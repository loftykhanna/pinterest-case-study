import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  seedTestPin,
  setupTestDb,
  teardownTestDb,
} from '../test/db-test-utils';
import {
  getPublicPinPath,
  getUserPinById,
  isUserCreatedPinId,
} from './pin-detail.service';

describe('pin-detail.service', () => {
  beforeEach(() => {
    setupTestDb();
  });

  afterEach(() => {
    teardownTestDb();
  });

  describe('isUserCreatedPinId', () => {
    it('returns true for UUID pins', () => {
      expect(isUserCreatedPinId('07fc13f6-f9a1-44f3-89ef-d4f353c76b96')).toBe(
        true,
      );
    });

    it('returns false for unsplash pins', () => {
      expect(isUserCreatedPinId('unsplash-abc123')).toBe(false);
    });
  });

  describe('getPublicPinPath', () => {
    it('builds path under /public/pin/', () => {
      expect(getPublicPinPath('07fc13f6-f9a1-44f3-89ef-d4f353c76b96')).toBe(
        '/public/pin/07fc13f6-f9a1-44f3-89ef-d4f353c76b96',
      );
    });
  });

  describe('getUserPinById', () => {
    it('returns a seeded user pin', () => {
      const pin = seedTestPin({ title: 'My Garden Pin' });
      const found = getUserPinById(pin.id);

      expect(found).not.toBeNull();
      expect(found?.title).toBe('My Garden Pin');
    });

    it('returns null for unsplash ids', () => {
      expect(getUserPinById('unsplash-abc123')).toBeNull();
    });

    it('returns null for missing ids', () => {
      expect(
        getUserPinById('07fc13f6-f9a1-44f3-89ef-d4f353c76b96'),
      ).toBeNull();
    });
  });
});
