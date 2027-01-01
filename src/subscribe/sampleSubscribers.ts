import type { CatalogCut } from "../../shared/catalog";
import {
  boxCents,
  boxWeight,
  centsToDollars,
  commitmentCents,
  earlyCancelRepayCents,
  type BoxQuantities,
  type PlanId,
} from "../../shared/subscription";

export type SampleSubscriber = {
  familyName: string;
  plan: PlanId;
  monthsCompleted: number;
  skipsUsed: number;
  status: string;
  cuts: BoxQuantities;
};

export const SAMPLE_SUBSCRIBERS: SampleSubscriber[] = [
  {
    familyName: "Sample: Holt",
    plan: "commitment",
    monthsCompleted: 5,
    skipsUsed: 1,
    status: "Active (sample)",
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
    familyName: "Sample: Miller",
    plan: "monthly",
    monthsCompleted: 2,
    skipsUsed: 0,
    status: "Active (sample)",
    cuts: { "ground-beef": 10, "chuck-roast": 3, "stew-meat": 2 },
  },
  {
    familyName: "Sample: Nguyen",
    plan: "commitment",
    monthsCompleted: 8,
    skipsUsed: 2,
    status: "Skipped this month (sample)",
    cuts: {
      "ground-beef": 7,
      ribeye: 2,
      "new-york-strip": 1,
      "sirloin-steak": 2,
      "flank-steak": 1.5,
      "short-ribs": 1.5,
    },
  },
  {
    familyName: "Sample: Brooks",
    plan: "monthly",
    monthsCompleted: 1,
    skipsUsed: 0,
    status: "Paused (sample)",
    cuts: { "ground-beef": 8, "chuck-roast": 2, brisket: 2.5, "sirloin-steak": 1 },
  },
];

export function subscriberMonthlyCents(cuts: CatalogCut[], row: SampleSubscriber): number {
  const regular = boxCents(cuts, row.cuts);
  return row.plan === "commitment" ? commitmentCents(regular) : regular;
}

export function subscriberDiscountTakenCents(cuts: CatalogCut[], row: SampleSubscriber): number {
  if (row.plan !== "commitment") return 0;
  return earlyCancelRepayCents(boxCents(cuts, row.cuts), row.monthsCompleted);
}

export function cutRollup(rows: SampleSubscriber[]): { cutId: string; lb: number }[] {
  const totals = new Map<string, number>();
  for (const row of rows) {
    if (row.status.startsWith("Paused") || row.status.startsWith("Skipped")) continue;
    for (const [cutId, lb] of Object.entries(row.cuts)) {
      totals.set(cutId, (totals.get(cutId) ?? 0) + lb);
    }
  }
  return [...totals.entries()].map(([cutId, lb]) => ({ cutId, lb }));
}

export function planLabel(plan: PlanId): string {
  return plan === "commitment" ? "12-month" : "Month-to-month";
}

export function sampleBoxLb(row: SampleSubscriber): number {
  return boxWeight(row.cuts);
}

export function dollars(cents: number): number {
  return centsToDollars(cents);
}
