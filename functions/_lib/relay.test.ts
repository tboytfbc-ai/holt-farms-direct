import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { relayAccepted } from "./relay.ts";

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
