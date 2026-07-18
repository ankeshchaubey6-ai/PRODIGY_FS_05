/**
 * Simple in-memory rate limiter for API routes.
 * For production, replace with Redis-based solution (Upstash, etc.)
 */

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const store = new Map<string, RateLimitEntry>();

interface RateLimitOptions {
  windowMs?: number;
  max?: number;
}

export async function rateLimit(
  identifier: string,
  options: RateLimitOptions = {}
): Promise<{ success: boolean; remaining: number; resetAt: number }> {
  const { windowMs = 60_000, max = 60 } = options;
  const now = Date.now();

  // Clean stale entries periodically
  if (Math.random() < 0.01) {
    for (const [key, entry] of store.entries()) {
      if (entry.resetAt < now) store.delete(key);
    }
  }

  const entry = store.get(identifier);

  if (!entry || entry.resetAt < now) {
    const newEntry: RateLimitEntry = {
      count: 1,
      resetAt: now + windowMs,
    };
    store.set(identifier, newEntry);
    return { success: true, remaining: max - 1, resetAt: newEntry.resetAt };
  }

  entry.count++;

  if (entry.count > max) {
    return { success: false, remaining: 0, resetAt: entry.resetAt };
  }

  return {
    success: true,
    remaining: max - entry.count,
    resetAt: entry.resetAt,
  };
}

/**
 * Rate limit helper for Next.js API routes.
 * Returns a 429 Response when the limit is exceeded.
 */
export async function withRateLimit(
  identifier: string,
  options?: RateLimitOptions
): Promise<Response | null> {
  const result = await rateLimit(identifier, options);

  if (!result.success) {
    return new Response(
      JSON.stringify({ error: "Too many requests. Please try again later." }),
      {
        status: 429,
        headers: {
          "Content-Type": "application/json",
          "X-RateLimit-Remaining": "0",
          "X-RateLimit-Reset": String(result.resetAt),
          "Retry-After": String(
            Math.ceil((result.resetAt - Date.now()) / 1000)
          ),
        },
      }
    );
  }

  return null;
}