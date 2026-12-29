import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { DEFAULT_CATALOG } from "../../shared/catalog.ts";
import { parseMixAmount, portionsFor } from "../../shared/mix.ts";

describe("package mix amounts", () => {
  it("keeps ounce amounts in ounces and converts them to pounds for the mix bar", () => {
    assert.deepEqual(parseMixAmount("8 oz filet mignon"), { lbs: 0.5, amountLabel: "8 oz" });
  });

  it("shows Sampler Box filet as 8 oz and totals about 17 lb", () => {
    const sampler = DEFAULT_CATALOG.products.find((item) => item.id === "sampler-box");
    assert.ok(sampler);
    const portions = portionsFor(sampler);
    const filet = portions.find((item) => item.label === "filet mignon");
    assert.ok(filet);
    assert.equal(filet.amountLabel, "8 oz");
    assert.equal(filet.lbs, 0.5);
    assert.equal(
      portions.reduce((sum, item) => sum + item.lbs, 0),
      17,
    );
    assert.equal(
      portions.map((item) => `${item.amountLabel} ${item.label}`).join(", "),
      "2 lb ground beef, 1 lb stew meat, 2.5 lb chuck roast, 2.5 lb round roast, 1.5 lb short ribs, 2.5 lb brisket piece, 1.5 lb flank steak, 1 lb sirloin steak, 1 lb New York strip, 1 lb ribeye, 8 oz filet mignon",
    );
  });
});
