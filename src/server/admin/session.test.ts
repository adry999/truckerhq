import { describe, it, expect } from "vitest";
import { ADMIN_SESSION_TTL_MS, sessionCookieOptions, signSession, verifySession } from "./session";

const SECRET = "x".repeat(48);
const NOW = Date.UTC(2026, 11, 11, 12);

describe("admin session", () => {
  it("verifies a token it signed", () => {
    expect(verifySession(signSession(SECRET, NOW), SECRET, NOW)).toBe(true);
  });

  it("expires after 12 hours", () => {
    const token = signSession(SECRET, NOW);
    expect(verifySession(token, SECRET, NOW + ADMIN_SESSION_TTL_MS - 1)).toBe(true);
    expect(verifySession(token, SECRET, NOW + ADMIN_SESSION_TTL_MS)).toBe(false);
    expect(ADMIN_SESSION_TTL_MS).toBe(12 * 60 * 60 * 1000);
  });

  it("rejects a token signed with another secret", () => {
    expect(verifySession(signSession("y".repeat(48), NOW), SECRET, NOW)).toBe(false);
  });

  it("rejects a token whose expiry was pushed forward", () => {
    const [expiresAt, sig] = signSession(SECRET, NOW).split(".");
    const tampered = `${Number(expiresAt) + 60_000}.${sig}`;
    expect(verifySession(tampered, SECRET, NOW)).toBe(false);
  });

  it("rejects a token with a changed signature", () => {
    const token = signSession(SECRET, NOW);
    const flipped = token.slice(0, -1) + (token.endsWith("A") ? "B" : "A");
    expect(verifySession(flipped, SECRET, NOW)).toBe(false);
  });

  it("rejects a forged far-future expiry even before checking the signature", () => {
    const farFuture = signSession(SECRET, NOW + 30 * ADMIN_SESSION_TTL_MS);
    expect(verifySession(farFuture, SECRET, NOW)).toBe(false);
  });

  it.each([undefined, "", "garbage", "123", "abc.def", `${NOW}.`, `${NOW + 1000}.${"a".repeat(42)}`])(
    "rejects malformed token %j",
    (token) => {
      expect(verifySession(token, SECRET, NOW)).toBe(false);
    },
  );

  it("sets an httpOnly, SameSite=Strict cookie scoped to /admin", () => {
    expect(sessionCookieOptions()).toMatchObject({
      httpOnly: true,
      sameSite: "strict",
      path: "/admin",
      maxAge: 12 * 60 * 60,
    });
  });
});
