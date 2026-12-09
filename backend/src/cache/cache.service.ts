import { Injectable, OnModuleDestroy } from '@nestjs/common';
import Redis from 'ioredis';

@Injectable()
export class CacheService implements OnModuleDestroy {
  private client: Redis | null = null;

  private getClient(): Redis | null {
    if (this.client) return this.client;
    const url = process.env.REDIS_URL;
    if (!url) return null;
    try {
      this.client = new Redis(url, { maxRetriesPerRequest: 2 });
      return this.client;
    } catch {
      return null;
    }
  }

  async get(key: string): Promise<string | null> {
    const redis = this.getClient();
    if (!redis) return null;
    try {
      return await redis.get(key);
    } catch {
      return null;
    }
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    const redis = this.getClient();
    if (!redis) return;
    try {
      if (ttlSeconds) await redis.setex(key, ttlSeconds, value);
      else await redis.set(key, value);
    } catch {
      // ignore
    }
  }

  async del(key: string): Promise<void> {
    const redis = this.getClient();
    if (!redis) return;
    try {
      await redis.del(key);
    } catch {
      // ignore
    }
  }

  /** Health probe: null when Redis is not configured, otherwise round-trip result. */
  async ping(): Promise<{ configured: boolean; ok: boolean; latencyMs?: number; error?: string }> {
    if (!process.env.REDIS_URL) return { configured: false, ok: false };
    const redis = this.getClient();
    if (!redis) return { configured: true, ok: false, error: 'client unavailable' };
    const t = Date.now();
    try {
      await redis.ping();
      return { configured: true, ok: true, latencyMs: Date.now() - t };
    } catch (err) {
      return { configured: true, ok: false, error: err instanceof Error ? err.message : 'ping failed' };
    }
  }

  /** Delete every key starting with `prefix` (SCAN, never KEYS). */
  async delByPrefix(prefix: string): Promise<void> {
    const redis = this.getClient();
    if (!redis) return;
    try {
      let cursor = '0';
      do {
        const [next, keys] = await redis.scan(cursor, 'MATCH', `${prefix}*`, 'COUNT', 200);
        cursor = next;
        if (keys.length) await redis.del(...keys);
      } while (cursor !== '0');
    } catch {
      // ignore
    }
  }

  async onModuleDestroy() {
    if (this.client) {
      this.client.disconnect();
      this.client = null;
    }
  }
}
