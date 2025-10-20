interface CacheEntry<T> { value: T; expiresAt: number }

const cache = new Map<string, CacheEntry<unknown>>();

export interface FetchWithCacheOptions {
	method?: string;
	headers?: Record<string, string>;
    body?: unknown;
	ttlMs?: number; // cache TTL
	timeoutMs?: number; // request timeout
}

export async function fetchWithCache<T = unknown>(url: string, options: FetchWithCacheOptions = {}): Promise<T> {
	const { ttlMs = 60_000, timeoutMs = 10_000, ...rest } = options;
	const cacheKey = JSON.stringify({ url, ...rest, ttlMs });
	const now = Date.now();

	const cached = cache.get(cacheKey) as CacheEntry<T> | undefined;
	if (cached && cached.expiresAt > now) return cached.value;

	const controller = new AbortController();
	const timeoutId = setTimeout(() => controller.abort(), timeoutMs);
	try {
    const resp = await fetch(url, { ...(rest as RequestInit), signal: controller.signal });
		if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
		const data = (await resp.json()) as T;
		cache.set(cacheKey, { value: data, expiresAt: now + ttlMs });
		return data;
	} finally {
		clearTimeout(timeoutId);
	}
}

export function clearCache() {
	cache.clear();
}
