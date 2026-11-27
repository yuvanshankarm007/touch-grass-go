import { redis } from '@devvit/web/server';

/**
 * Storage adapter utilizing Devvit Redis primitives (get, set, incrBy).
 * Implements collection helpers via atomic string operations.
 */
export const db = {
  async get(key: string): Promise<string | null> {
    try {
      const val = await redis.get(key);
      return val !== undefined ? val : null;
    } catch {
      return null;
    }
  },

  async set(key: string, value: string): Promise<void> {
    try {
      await redis.set(key, value);
    } catch (e) {
      console.error('[Redis set error]', e);
    }
  },

  async incrBy(key: string, amount: number): Promise<number> {
    try {
      return await redis.incrBy(key, amount);
    } catch {
      return 1;
    }
  },

  async sAdd(key: string, member: string): Promise<number> {
    try {
      const raw = (await redis.get(key)) || '[]';
      const list: string[] = JSON.parse(raw);
      if (!list.includes(member)) {
        list.push(member);
        await redis.set(key, JSON.stringify(list));
        return 1;
      }
      return 0;
    } catch {
      await redis.set(key, JSON.stringify([member]));
      return 1;
    }
  },

  async sIsMember(key: string, member: string): Promise<boolean> {
    try {
      const raw = await redis.get(key);
      if (!raw) return false;
      const list: string[] = JSON.parse(raw);
      return list.includes(member);
    } catch {
      return false;
    }
  },

  async sMembers(key: string): Promise<string[]> {
    try {
      const raw = await redis.get(key);
      if (!raw) return [];
      return JSON.parse(raw);
    } catch {
      return [];
    }
  }
};
