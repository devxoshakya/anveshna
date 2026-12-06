import axios from "axios";

const CACHE_PREFIX = "anveshna-api";
const DEFAULT_TTL = 24 * 60 * 60 * 1000;

interface CacheItem {
  value: unknown;
  timestamp: number;
}

function storageKey(key: string) {
  return `${CACHE_PREFIX}:${key}`;
}

function readCache<T>(key: string, ttl: number): T | undefined {
  if (typeof window === "undefined") return undefined;

  try {
    const raw = sessionStorage.getItem(storageKey(key));
    if (!raw) return undefined;

    const item = JSON.parse(raw) as CacheItem;
    if (Date.now() - item.timestamp > ttl) {
      sessionStorage.removeItem(storageKey(key));
      return undefined;
    }

    return item.value as T;
  } catch {
    return undefined;
  }
}

function writeCache(key: string, value: unknown) {
  if (typeof window === "undefined") return;

  try {
    sessionStorage.setItem(
      storageKey(key),
      JSON.stringify({ value, timestamp: Date.now() } satisfies CacheItem),
    );
  } catch {
    // A full or disabled session store should not block playback.
  }
}

function toError(error: unknown): Error {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status;
    const message =
      (error.response?.data as { message?: string } | undefined)?.message ||
      error.message;

    return new Error(status ? `Request failed (${status}): ${message}` : message);
  }

  return error instanceof Error ? error : new Error("Request failed");
}

export async function apiGet<T>(
  url: string,
  options: { cacheKey?: string; ttl?: number; signal?: AbortSignal } = {},
): Promise<T> {
  const ttl = options.ttl ?? DEFAULT_TTL;

  if (options.cacheKey) {
    const cached = readCache<T>(options.cacheKey, ttl);
    if (cached !== undefined) return cached;
  }

  try {
    const response = await axios.get<T>(
      `/api/data?url=${encodeURIComponent(url)}`,
      { timeout: 15000, signal: options.signal },
    );

    if (options.cacheKey) {
      writeCache(options.cacheKey, response.data);
    }

    return response.data;
  } catch (error) {
    throw toError(error);
  }
}
