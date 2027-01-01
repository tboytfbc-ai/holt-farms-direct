import type { CatalogCut } from "./catalog.ts";

export const PREMIUM_CUT_IDS = ["ribeye", "new-york-strip", "filet-mignon"] as const;
export const BRISKET_ID = "brisket";
export const FLANK_ID = "flank-steak";
export const BRISKET_PACKAGE_LB = 2.5;
export const FLANK_PACKAGE_LB = 1.5;
export const MIN_BOX_LB = 10;
export const MIN_BOX_DOLLARS = 100;
export const COMMITMENT_DISCOUNT = 0.1;
export const MAX_CUT_LB = 40;
export const CUTOFF_TIME_ZONE = "America/Chicago";

export type PlanId = "monthly" | "commitment";
export type BoxQuantities = Record<string, number>;

export type SubscriptionTemplate = {
  id: string;
  name: string;
  weightLabel: string;
  blurb: string;
  cuts: BoxQuantities;
};

export const SUBSCRIPTION_TEMPLATES: SubscriptionTemplate[] = [
  {
    id: "everyday",
    name: "Everyday",
    weightLabel: "~15 lb",
    blurb: "A simple monthly mix for weeknight meals.",
    cuts: { "ground-beef": 10, "chuck-roast": 3, "stew-meat": 2 },
  },
  {
    id: "family",
    name: "Family",
    weightLabel: "~20 lb",
    blurb: "More steaks and roasts for a full household.",
    cuts: {
      "ground-beef": 10,
      "chuck-roast": 2,
      "round-roast": 2,
      "stew-meat": 2,
      "sirloin-steak": 2,
      "new-york-strip": 2,
    },
  },
  {
    id: "grill",
    name: "Grill",
    weightLabel: "~15 lb",
    blurb: "Steaks and ribs for the grill, with ground beef on the side.",
    cuts: {
      "ground-beef": 7,
      ribeye: 2,
      "new-york-strip": 1,
      "sirloin-steak": 2,
      "flank-steak": 1.5,
      "short-ribs": 1.5,
    },
  },
];

export function isPackageCut(cutId: string): boolean {
  return cutId === BRISKET_ID || cutId === FLANK_ID;
}

export function packageLb(cutId: string): number {
  if (cutId === BRISKET_ID) return BRISKET_PACKAGE_LB;
  if (cutId === FLANK_ID) return FLANK_PACKAGE_LB;
  return 1;
}

export function isPremiumCut(cutId: string): boolean {
  return (PREMIUM_CUT_IDS as readonly string[]).includes(cutId);
}

export function lineCents(pricePerLb: number, lb: number): number {
  return Math.round(pricePerLb * lb * 100);
}

export function boxWeight(quantities: BoxQuantities): number {
  return Object.values(quantities).reduce((sum, lb) => sum + (lb > 0 ? lb : 0), 0);
}

export function premiumWeight(quantities: BoxQuantities): number {
  return PREMIUM_CUT_IDS.reduce((sum, id) => sum + (quantities[id] ?? 0), 0);
}

export function boxCents(cuts: CatalogCut[], quantities: BoxQuantities): number {
  return cuts.reduce((sum, cut) => sum + lineCents(cut.pricePerLb, quantities[cut.id] ?? 0), 0);
}

export function centsToDollars(cents: number): number {
  return cents / 100;
}

export function commitmentCents(monthlyCents: number): number {
  return Math.round(monthlyCents * (1 - COMMITMENT_DISCOUNT));
}

export function monthlySavingsCents(monthlyCents: number): number {
  return monthlyCents - commitmentCents(monthlyCents);
}

export function earlyCancelRepayCents(monthlyCents: number, monthsCompleted: number): number {
  return monthlySavingsCents(monthlyCents) * Math.max(0, monthsCompleted);
}

export function meetsMinimum(weightLb: number, monthlyCents: number): boolean {
  return weightLb >= MIN_BOX_LB || monthlyCents >= MIN_BOX_DOLLARS * 100;
}

export function minimumMessage(weightLb: number, monthlyCents: number): string | null {
  if (meetsMinimum(weightLb, monthlyCents)) return null;
  return "Add a little more beef: a monthly box needs at least 10 lb or $100 before you can join the waitlist.";
}

export function clampBox(cuts: CatalogCut[], quantities: BoxQuantities): BoxQuantities {
  const next: BoxQuantities = {};
  for (const cut of cuts) {
    const raw = quantities[cut.id] ?? 0;
    if (raw <= 0) continue;
    if (cut.id === BRISKET_ID) {
      next[cut.id] = BRISKET_PACKAGE_LB;
      continue;
    }
    if (cut.id === FLANK_ID) {
      next[cut.id] = FLANK_PACKAGE_LB;
      continue;
    }
    next[cut.id] = Math.min(MAX_CUT_LB, raw);
  }

  let premium = premiumWeight(next);
  if (premium > 3) {
    for (const id of [...PREMIUM_CUT_IDS].reverse()) {
      if (premium <= 3) break;
      const current = next[id] ?? 0;
      if (current <= 0) continue;
      const overflow = premium - 3;
      const reduced = Math.max(0, current - overflow);
      if (reduced > 0) next[id] = reduced;
      else delete next[id];
      premium = premiumWeight(next);
    }
  }
  return next;
}

export function changeCut(
  cuts: CatalogCut[],
  quantities: BoxQuantities,
  cutId: string,
  delta: number,
): { quantities: BoxQuantities; error: string | null } {
  const cut = cuts.find((item) => item.id === cutId);
  if (!cut) return { quantities, error: "That cut is not in the current list." };

  const current = quantities[cutId] ?? 0;
  let nextLb = current;

  if (isPackageCut(cutId)) {
    nextLb = delta > 0 ? packageLb(cutId) : 0;
  } else {
    nextLb = Math.round((current + delta) * 2) / 2;
    if (nextLb < 0) nextLb = 0;
    if (nextLb > MAX_CUT_LB) {
      return { quantities, error: `You can add up to ${MAX_CUT_LB} lb of ${cut.name} in a monthly box.` };
    }
  }

  const next = { ...quantities, [cutId]: nextLb };
  if (nextLb <= 0) delete next[cutId];

  if (isPremiumCut(cutId) && premiumWeight(next) > 3) {
    return {
      quantities,
      error: "Premium steaks (ribeye, New York strip, and filet) are limited to 3 lb combined each month.",
    };
  }

  return { quantities: next, error: null };
}

export function togglePackage(
  cuts: CatalogCut[],
  quantities: BoxQuantities,
  cutId: string,
): { quantities: BoxQuantities; error: string | null } {
  const current = quantities[cutId] ?? 0;
  return changeCut(cuts, quantities, cutId, current > 0 ? -1 : 1);
}

function zonedParts(date: Date, timeZone: string): { year: number; month: number; day: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "numeric",
    day: "numeric",
  }).formatToParts(date);
  const read = (type: string) => Number(parts.find((part) => part.type === type)?.value);
  return { year: read("year"), month: read("month"), day: read("day") };
}

export function nextCutoffDate(now = new Date(), timeZone = CUTOFF_TIME_ZONE): Date {
  const { year, month, day } = zonedParts(now, timeZone);
  if (day <= 15) return new Date(Date.UTC(year, month - 1, 15));
  const nextMonth = month === 12 ? 1 : month + 1;
  const nextYear = month === 12 ? year + 1 : year;
  return new Date(Date.UTC(nextYear, nextMonth - 1, 15));
}

export function formatCutoffDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

export function formatLb(lb: number): string {
  return Number.isInteger(lb) ? `${lb} lb` : `${lb} lb`;
}
