import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { DEFAULT_CATALOG } from "../../shared/catalog.ts";
import {
  BOX_LIMIT_MESSAGE,
  CUT_LIMIT_MESSAGE,
  CUT_WHOLE_POUND_MESSAGE,
  quoteOrder,
} from "../../shared/pricing.ts";

const pickup = { handoff: "pickup" as const, freezer: false };

describe("order quantity limits", () => {
  it("accepts a whole-pound cut up to 200 lb", () => {
    const quote = quoteOrder(DEFAULT_CATALOG, {
      ...pickup,
      products: [],
      cuts: [{ id: "ground-beef", lb: 200 }],
    });
    assert.equal(quote.lines[0]?.qty, 200);
  });

  it("rejects more than 200 lb of one cut", () => {
    assert.throws(
      () =>
        quoteOrder(DEFAULT_CATALOG, {
          ...pickup,
          products: [],
          cuts: [{ id: "ground-beef", lb: 201 }],
        }),
      (error: unknown) => error instanceof Error && error.message === CUT_LIMIT_MESSAGE,
    );
  });

  it("rejects fractional cut pounds", () => {
    assert.throws(
      () =>
        quoteOrder(DEFAULT_CATALOG, {
          ...pickup,
          products: [],
          cuts: [{ id: "ribeye", lb: 1.5 }],
        }),
      (error: unknown) => error instanceof Error && error.message === CUT_WHOLE_POUND_MESSAGE,
    );
  });

  it("allows several cuts as long as each stays within 200 lb", () => {
    const quote = quoteOrder(DEFAULT_CATALOG, {
      ...pickup,
      products: [],
      cuts: [
        { id: "ground-beef", lb: 200 },
        { id: "ribeye", lb: 200 },
      ],
    });
    assert.equal(quote.lines.length, 2);
  });

  it("rejects more than 10 of one box", () => {
    assert.throws(
      () =>
        quoteOrder(DEFAULT_CATALOG, {
          ...pickup,
          products: [{ id: "starter-box", qty: 11 }],
          cuts: [],
        }),
      (error: unknown) => error instanceof Error && error.message === BOX_LIMIT_MESSAGE,
    );
  });
});
