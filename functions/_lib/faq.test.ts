import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { DEFAULT_CATALOG } from "../../shared/catalog.ts";
import { faqsFromCatalog } from "../../src/data.ts";

describe("FAQ catalog copy", () => {
  it("reads the quarter cut mix from the catalog", () => {
    const faqs = faqsFromCatalog(DEFAULT_CATALOG);
    const quarter = faqs.find((item) => item.question === "What comes in a quarter share?");
    assert.ok(quarter);
    assert.match(quarter.answer, /66 lb ground beef/);
    assert.match(quarter.answer, /29 lb assorted steaks/);
    assert.match(quarter.answer, /24 lb roasts/);
    assert.match(quarter.answer, /6 lb stew beef/);
    assert.doesNotMatch(quarter.answer, /58 lb ground beef/);
    assert.doesNotMatch(quarter.answer, /14 lb stew beef/);
  });

  it("keeps fallback freezer prices aligned with the live catalog", () => {
    assert.deepEqual(
      DEFAULT_CATALOG.freezers.map((freezer) => [freezer.sizeCuFt, freezer.price, freezer.status]),
      [
        [5, 249, "available"],
        [10, 379, "available"],
        [15, 679, "available"],
        [20, 849, "available"],
      ],
    );
  });

  it("says priced freezers come with the beef and omits quote wording when every price is set", () => {
    const faqs = faqsFromCatalog(DEFAULT_CATALOG);
    const freezer = faqs.find((item) => item.question === "Can I add a freezer?");
    assert.ok(freezer);
    assert.match(freezer.answer, /priced as listed/);
    assert.match(freezer.answer, /no extra delivery charge/);
    assert.doesNotMatch(freezer.answer, /freezer quote/);
  });

  it("keeps quote wording only when a freezer price is blank", () => {
    const catalog = {
      ...DEFAULT_CATALOG,
      freezers: DEFAULT_CATALOG.freezers.map((freezer, index) =>
        index === 0 ? { ...freezer, price: null } : freezer,
      ),
    };
    const faqs = faqsFromCatalog(catalog);
    const freezer = faqs.find((item) => item.question === "Can I add a freezer?");
    assert.ok(freezer);
    assert.match(freezer.answer, /priced as listed/);
    assert.match(freezer.answer, /freezer quote/);
  });
});
