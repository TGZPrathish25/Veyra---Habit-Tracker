import { describe, it, expect, vi, afterEach } from 'vitest';
import { TtlLruCache } from '../../src/lib/lruCache.js';

describe('TtlLruCache', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('stores and retrieves values within TTL', () => {
    const cache = new TtlLruCache<string, number>(10, 5000);
    cache.set('a', 1);
    expect(cache.get('a')).toBe(1);
  });

  it('evicts entries after TTL expires', () => {
    vi.useFakeTimers();
    const cache = new TtlLruCache<string, number>(10, 1000);
    cache.set('a', 42);
    vi.advanceTimersByTime(1001);
    expect(cache.get('a')).toBeUndefined();
  });

  it('evicts least-recently-used entry when maxEntries is exceeded', () => {
    const cache = new TtlLruCache<string, number>(2, 5000);
    cache.set('a', 1);
    cache.set('b', 2);
    // Access 'a' so 'b' becomes least-recently-used
    expect(cache.get('a')).toBe(1);
    cache.set('c', 3);

    expect(cache.get('a')).toBe(1);
    expect(cache.get('b')).toBeUndefined();
    expect(cache.get('c')).toBe(3);
  });
});
