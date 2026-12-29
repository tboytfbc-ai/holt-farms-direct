import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  DEFAULT_ADMIN_EMAILS,
  LOGIN_LINK_MESSAGE,
  MAGIC_LINK_MS,
  adminAllowlist,
  createMagicToken,
  emailAllowed,
  hashToken,
  readMagicToken,
} from "./auth.ts";

const SECRET = "test-session-secret";

describe("admin allowlist", () => {
  it("uses the default emails when ADMIN_EMAILS is unset", () => {
    assert.deepEqual(adminAllowlist(undefined), DEFAULT_ADMIN_EMAILS);
    assert.equal(emailAllowed("Sales@HoltFarmsDirect.com", undefined), true);
    assert.equal(emailAllowed("nobody@example.com", undefined), false);
  });

  it("reads a comma-separated ADMIN_EMAILS override", () => {
    assert.equal(emailAllowed("owner@example.com", "owner@example.com, other@example.com"), true);
    assert.equal(emailAllowed("sales@holtfarmsdirect.com", "owner@example.com"), false);
  });
});

describe("magic sign-in tokens", () => {
  it("creates a 15-minute HMAC token that verifies with the same secret", async () => {
    const before = Date.now();
    const { token, expiresAt } = await createMagicToken(SECRET);
    assert.ok(expiresAt >= before + MAGIC_LINK_MS - 50);
    assert.ok(expiresAt <= Date.now() + MAGIC_LINK_MS + 50);
    const parsed = await readMagicToken(token, SECRET);
    assert.equal(parsed?.expiresAt, expiresAt);
  });

  it("rejects a tampered or wrong-secret token", async () => {
    const { token } = await createMagicToken(SECRET);
    const tampered = `${token.slice(0, -2)}aa`;
    assert.equal(await readMagicToken(tampered, SECRET), null);
    assert.equal(await readMagicToken(token, "other-secret"), null);
  });

  it("rejects an expired token", async () => {
    const { token } = await createMagicToken(SECRET);
    const [nonce, , signature] = token.split(".");
    const expired = `${nonce}.${Date.now() - 1000}.${signature}`;
    assert.equal(await readMagicToken(expired, SECRET), null);
  });

  it("hashes tokens for single-use storage without keeping the raw token", async () => {
    const { token } = await createMagicToken(SECRET);
    const first = await hashToken(token);
    const second = await hashToken(token);
    assert.equal(first, second);
    assert.notEqual(first, token);
    assert.equal(LOGIN_LINK_MESSAGE, "If that email is allowed, a link was sent");
  });
});
