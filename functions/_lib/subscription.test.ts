import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { DEFAULT_CATALOG } from "../../shared/catalog.ts";
import {
  boxCents,
  boxWeight,
  changeCut,
  commitmentCents,
  earlyCancelRepayCents,
  formatCutoffDate,
  meetsMinimum,
  monthlySavingsCents,
  nextCutoffDate,
  SUBSCRIPTION_TEMPLATES,
  togglePackage,
} from "../../shared/subscription.ts";

const cuts = DEFAULT_CATALOG.cuts;

describe("monthly subscription preview", () => {
  it("prices the starter templates from the current cut list", () => {
    const everyday = SUBSCRIPTION_TEMPLATES[0];
    const family = SUBSCRIPTION_TEMPLATES[1];
    const grill = SUBSCRIPTION_TEMPLATES[2];
    assert.equal(boxWeight(everyday.cuts), 15);
    assert.equal(boxWeight(family.cuts), 20);
    assert.equal(boxWeight(grill.cuts), 15);
    assert.equal(boxCents(cuts, everyday.cuts), 16285);
    assert.equal(boxCents(cuts, family.cuts), 26780);
    assert.equal(boxCents(cuts, grill.cuts), 24536);
  });

  it("requires 10 lb or $100 before waitlist", () => {
    assert.equal(meetsMinimum(9, 9999), false);
    assert.equal(meetsMinimum(10, 5000), true);
    assert.equal(meetsMinimum(4, 10000), true);
  });

  it("caps premium steaks at 3 lb combined", () => {
    const start = { ribeye: 2, "new-york-strip": 1 };
    const blocked = changeCut(cuts, start, "filet-mignon", 1);
    assert.equal(blocked.error?.includes("3 lb"), true);
    assert.deepEqual(blocked.quantities, start);
  });

  it("adds brisket and flank as one package", () => {
    const brisket = togglePackage(cuts, {}, "brisket");
    assert.equal(brisket.quantities.brisket, 2.5);
    const cleared = togglePackage(cuts, brisket.quantities, "brisket");
    assert.equal(cleared.quantities.brisket, undefined);
    const flank = togglePackage(cuts, {}, "flank-steak");
    assert.equal(flank.quantities["flank-steak"], 1.5);
  });

  it("takes 10% off the 12-month plan and shows early-cancel repayment", () => {
    assert.equal(commitmentCents(16285), 14657);
    assert.equal(monthlySavingsCents(16285), 1628);
    assert.equal(earlyCancelRepayCents(16285, 5), 8140);
  });

  it("computes the next 15th cutoff in farm time", () => {
    assert.equal(formatCutoffDate(nextCutoffDate(new Date("2027-01-01T12:00:00Z"))), "January 15, 2027");
    assert.equal(formatCutoffDate(nextCutoffDate(new Date("2027-01-15T18:00:00Z"))), "January 15, 2027");
    assert.equal(formatCutoffDate(nextCutoffDate(new Date("2027-01-16T18:00:00Z"))), "February 15, 2027");
  });
});
