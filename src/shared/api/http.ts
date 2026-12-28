const memory = new Map<string, { expires: number; value: unknown }>();
const inflight = new Map<string, Promise<unknown>>();

type CacheOptions = {
  ttlMs?: number;
  credentials?: RequestCredentials;
  revalidateSeconds?: number;
};

function isServer() {
  return typeof window === "undefined";
}

export async function cachedGetJson<T>(url: string, options: CacheOptions = {}): Promise<T> {
  const ttlMs = options.ttlMs ?? 20_000;

  if (!isServer()) {
    const cached = memory.get(url);
    if (cached && cached.expires > Date.now()) {
      return cached.value as T;
    }
  }

  const pending = inflight.get(url);
  if (pending) return pending as Promise<T>;

  const request = (async () => {
    const init: RequestInit & { next?: { revalidate: number } } = {
      credentials: options.credentials,
    };

    if (!isServer()) {
      init.cache = "default";
    }

    const res = await fetch(url, init);
    if (!res.ok) {
      throw new Error(`API ${url} failed: ${res.status}`);
    }
    const json = (await res.json()) as T;
    if (!isServer()) {
      memory.set(url, { expires: Date.now() + ttlMs, value: json });
    }
    return json;
  })().finally(() => {
    inflight.delete(url);
  });

  inflight.set(url, request);
  return request as Promise<T>;
}

export function clearPublicGetCache() {
  memory.clear();
  inflight.clear();
}
