import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { DEFAULT_CATALOG } from "../../shared/catalog.ts";
import { validateWaitlist } from "../../shared/waitlist.ts";

const cuts = DEFAULT_CATALOG.cuts;

describe("monthly box waitlist", () => {
  it("accepts a valid Everyday box and prices the chosen plan", () => {
    const monthly = validateWaitlist(cuts, {
      name: "Test Family",
      email: "test@example.com",
      plan: "monthly",
      cuts: [
        { id: "ground-beef", lb: 10 },
        { id: "chuck-roast", lb: 3 },
        { id: "stew-meat", lb: 2 },
      ],
    });
    assert.equal("error" in monthly, false);
    if ("error" in monthly) return;
    assert.equal(monthly.monthlyCents, 16285);
    assert.equal(monthly.weightLb, 15);

    const commitment = validateWaitlist(cuts, {
      name: "Test Family",
      email: "test@example.com",
      plan: "commitment",
      cuts: [
        { id: "ground-beef", lb: 10 },
        { id: "chuck-roast", lb: 3 },
        { id: "stew-meat", lb: 2 },
      ],
    });
    assert.equal("error" in commitment, false);
    if ("error" in commitment) return;
    assert.equal(commitment.monthlyCents, 14657);
  });

  it("rejects a box under the minimum and a missing email", () => {
    const small = validateWaitlist(cuts, {
      name: "Test Family",
      email: "test@example.com",
      plan: "monthly",
      cuts: [{ id: "ground-beef", lb: 5 }],
    });
    assert.equal("error" in small, true);

    const noEmail = validateWaitlist(cuts, {
      name: "Test Family",
      email: "not-an-email",
      plan: "monthly",
      cuts: [{ id: "ground-beef", lb: 10 }],
    });
    assert.equal("error" in noEmail, true);
  });
});
