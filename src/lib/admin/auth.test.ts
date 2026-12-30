import { describe, expect, it } from "vitest";
import { hashPassword, verifyPassword } from "./auth";

describe("password hashing", () => {
  it("round-trips a correct password", async () => {
    const hash = await hashPassword("REDACTED_LEGACY_PASSWORD");
    expect(await verifyPassword("REDACTED_LEGACY_PASSWORD", hash)).toBe(true);
  });

  it("rejects a wrong password", async () => {
    const hash = await hashPassword("REDACTED_LEGACY_PASSWORD");
    expect(await verifyPassword("wrong-password", hash)).toBe(false);
  });

  it("produces a unique salt per hash", async () => {
    const a = await hashPassword("same-password");
    const b = await hashPassword("same-password");
    expect(a).not.toBe(b);
    expect(await verifyPassword("same-password", a)).toBe(true);
    expect(await verifyPassword("same-password", b)).toBe(true);
  });

  it("stores salt:hash hex format", async () => {
    const hash = await hashPassword("secret");
    expect(hash).toMatch(/^[0-9a-f]+:[0-9a-f]+$/);
    const [salt, key] = hash.split(":");
    expect(salt).toHaveLength(32); // 16 bytes hex
    expect(key).toHaveLength(128); // 64 bytes hex
  });

  it("rejects malformed stored hashes without throwing", async () => {
    expect(await verifyPassword("x", "not-a-hash")).toBe(false);
    expect(await verifyPassword("x", "")).toBe(false);
  });
});
