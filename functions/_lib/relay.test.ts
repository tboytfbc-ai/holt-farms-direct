import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildRelayEnvelope,
  formatRelayBody,
  hmacSha256Hex,
  relayAccepted,
  relaySecretReady,
} from "./relay.ts";

const TEST_SECRET = "a".repeat(64);
const KNOWN_PAYLOAD = '{"ts":1700000000,"id":"order-123","subject":"Holt Farms order request","body":"Name: Test"}';
const KNOWN_SIG = "4543860af9c5257249ee6f7ba217349678eec2e9e371b1c0033ddb4ba123b86c";

describe("mail relay response", () => {
  it("treats the Apps Script ok:false body as a failed send", () => {
    assert.equal(relayAccepted(200, '{"ok":false}'), false);
  });

  it("treats an ok:true body as a successful send", () => {
    assert.equal(relayAccepted(200, '{"ok":true}'), true);
  });

  it("accepts a plain success response", () => {
    assert.equal(relayAccepted(200, "OK"), true);
  });
});

describe("signed relay envelope", () => {
  it("accepts only a 64-character lowercase hex secret", () => {
    assert.equal(relaySecretReady(TEST_SECRET), true);
    assert.equal(relaySecretReady(undefined), false);
    assert.equal(relaySecretReady("A".repeat(64)), false);
    assert.equal(relaySecretReady("abc"), false);
  });

  it("matches a known HMAC-SHA256 vector", async () => {
    assert.equal(await hmacSha256Hex(TEST_SECRET, KNOWN_PAYLOAD), KNOWN_SIG);
  });

  it("signs the exact payload string and keeps the envelope shape", async () => {
    const envelope = await buildRelayEnvelope(
      TEST_SECRET,
      {
        subject: "Holt Farms order request\n",
        orderId: "order-123",
        name: "Test",
        email: "test@example.com",
        items: [{ name: "Ground beef", kind: "cut", qty: 2, unitPrice: 9.99, lineTotal: 19.98 }],
        estimatedTotal: "$19.98",
      },
      1700000000,
    );
    assert.ok(envelope);
    assert.deepEqual(Object.keys(envelope).sort(), ["payload", "sig"]);
    const inner = JSON.parse(envelope.payload) as {
      ts: number;
      id: string;
      subject: string;
      body: string;
    };
    assert.equal(inner.ts, 1700000000);
    assert.equal(inner.id, "order-123");
    assert.equal(inner.subject, "Holt Farms order request");
    assert.match(inner.body, /Name: Test/);
    assert.match(inner.body, /Ground beef · 2 lb/);
    assert.equal(envelope.sig, await hmacSha256Hex(TEST_SECRET, envelope.payload));
    assert.match(envelope.sig, /^[0-9a-f]{64}$/);
    assert.ok(JSON.stringify(envelope).length <= 16000);
  });

  it("includes a sign-in link in the plain-text body", () => {
    const body = formatRelayBody({
      subject: "Holt Farms admin sign-in link",
      email: "sales@holtfarmsdirect.com",
      signInUrl: "https://holtfarmsdirect.com/api/admin/verify?token=abc",
      expiresInMinutes: 15,
    });
    assert.match(body, /Sign-in link: https:\/\/holtfarmsdirect.com\/api\/admin\/verify\?token=abc/);
  });
});
