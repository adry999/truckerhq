import "server-only";

export type RateLimiter = {
  /** Records a hit for `key` and returns true once the key is over its limit for the window. */
  hit(key: string): boolean;
  size(): number;
  reset(): void;
};

// In-memory sliding window. Resets on restart and is per-process, so it is a
// speed bump against casual abuse, not a hard guarantee. Swap for a shared
// store if abuse gets serious.
export function createRateLimiter({
  windowMs,
  max,
  maxTrackedKeys = 1000,
}: {
  windowMs: number;
  max: number;
  maxTrackedKeys?: number;
}): RateLimiter {
  const hits = new Map<string, number[]>();

  function sweepExpired(now: number): void {
    for (const [key, timestamps] of hits) {
      if (now - timestamps[timestamps.length - 1]! >= windowMs) hits.delete(key);
    }
  }

  return {
    hit(key) {
      const now = Date.now();
      if (hits.size > maxTrackedKeys) sweepExpired(now);
      const timestamps = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
      timestamps.push(now);
      hits.set(key, timestamps);
      return timestamps.length > max;
    },
    size: () => hits.size,
    reset: () => hits.clear(),
  };
}
