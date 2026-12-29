import type { CatalogProduct } from "./catalog.ts";

export type MixTone = "ground" | "steaks" | "roasts" | "stew" | "specialty";

export type MixPortion = {
  key: string;
  label: string;
  lbs: number;
  amountLabel: string;
  tone: MixTone;
};

export function toneFor(label: string): MixTone {
  const text = label.toLowerCase();
  if (text.includes("ground")) return "ground";
  if (text.includes("steak")) return "steaks";
  if (text.includes("roast")) return "roasts";
  if (text.includes("stew")) return "stew";
  return "specialty";
}

export function parseMixAmount(text: string): { lbs: number; amountLabel: string } | null {
  const ozMatch = text.match(/(\d+(?:\.\d+)?)\s*oz\b/i);
  if (ozMatch) {
    const oz = Number(ozMatch[1]);
    if (!Number.isFinite(oz) || oz <= 0) return null;
    return { lbs: oz / 16, amountLabel: `${oz} oz` };
  }

  const match = text.match(/(\d+(?:\.\d+)?)/);
  if (!match) return null;
  const lbs = Number(match[1]);
  if (!Number.isFinite(lbs) || lbs <= 0) return null;
  return { lbs, amountLabel: `${lbs} lb` };
}

export function stripMixAmount(text: string): string {
  return text.replace(/^\d+(?:\.\d+)?\s*(?:lbs?|oz)\s+/i, "").trim() || text;
}

export function portionsFor(product: CatalogProduct): MixPortion[] {
  if (product.cutMix.length) {
    return product.cutMix.flatMap((item) => {
      const amount = parseMixAmount(item.amount);
      if (!amount) return [];
      return [{ key: item.label, label: item.label, lbs: amount.lbs, amountLabel: amount.amountLabel, tone: toneFor(item.label) }];
    });
  }

  return product.contents.flatMap((item) => {
    const amount = parseMixAmount(item);
    if (!amount) return [];
    const label = stripMixAmount(item);
    return [{ key: item, label, lbs: amount.lbs, amountLabel: amount.amountLabel, tone: toneFor(item) }];
  });
}
