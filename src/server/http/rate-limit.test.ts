import { describe, it, expect, vi, afterEach } from "vitest";
import { createRateLimiter } from "./rate-limit";

afterEach(() => vi.useRealTimers());

describe("createRateLimiter", () => {
  it("blocks a key once it goes over the limit inside the window", () => {
    const limiter = createRateLimiter({ windowMs: 1000, max: 2 });
    expect([limiter.hit("k"), limiter.hit("k"), limiter.hit("k")]).toEqual([false, false, true]);
    expect(limiter.hit("other")).toBe(false);
  });

  it("keeps each limiter's window separate", () => {
    vi.useFakeTimers();
    const short = createRateLimiter({ windowMs: 60_000, max: 1 });
    const long = createRateLimiter({ windowMs: 15 * 60_000, max: 1 });
    short.hit("ip");
    long.hit("ip");
    vi.advanceTimersByTime(60_001);
    expect(short.hit("ip")).toBe(false);
    expect(long.hit("ip")).toBe(true);
  });

  it("drops expired keys once it tracks too many", () => {
    vi.useFakeTimers();
    const limiter = createRateLimiter({ windowMs: 1000, max: 5, maxTrackedKeys: 3 });
    for (let i = 0; i < 5; i++) limiter.hit(`old-${i}`);
    vi.advanceTimersByTime(1001);
    limiter.hit("fresh");
    expect(limiter.size()).toBe(1);
  });
});
