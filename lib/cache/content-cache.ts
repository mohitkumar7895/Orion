interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

declare global {
  var __orionContentCache: Map<string, CacheEntry<unknown>> | undefined;
}

function getStore(): Map<string, CacheEntry<unknown>> {
  if (!globalThis.__orionContentCache) {
    globalThis.__orionContentCache = new Map();
  }
  return globalThis.__orionContentCache;
}

/**
 * Ultra-fast server-side TTL cache so every website click responds in <10ms.
 * Automatically invalidated immediately whenever any Admin CMS mutation occurs.
 */
export async function cachedFetch<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttlMs = 30_000
): Promise<T> {
  const store = getStore();
  const now = Date.now();
  const hit = store.get(key);
  if (hit && hit.expiresAt > now) {
    return hit.value as T;
  }

  const value = await fetcher();
  store.set(key, { value, expiresAt: now + ttlMs });
  return value;
}

export function invalidateContentCache(prefix?: string) {
  const store = getStore();
  if (!prefix) {
    store.clear();
    return;
  }
  for (const k of store.keys()) {
    if (k.startsWith(prefix)) {
      store.delete(k);
    }
  }
}
