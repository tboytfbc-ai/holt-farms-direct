import type { CatalogCut } from "./catalog.ts";
import {
  boxCents,
  boxWeight,
  clampBox,
  commitmentCents,
  meetsMinimum,
  premiumWeight,
  type BoxQuantities,
  type PlanId,
} from "./subscription.ts";

export type WaitlistCut = { id: string; lb: number };

export type WaitlistInput = {
  name?: string;
  email?: string;
  phone?: string;
  plan?: string;
  cuts?: WaitlistCut[];
  notes?: string;
  botField?: string;
};

export type ValidWaitlist = {
  name: string;
  email: string;
  phone: string;
  plan: PlanId;
  cuts: BoxQuantities;
  notes: string;
  weightLb: number;
  monthlyCents: number;
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function quantitiesFromCuts(cuts: WaitlistCut[] | undefined): BoxQuantities {
  const quantities: BoxQuantities = {};
  for (const item of cuts ?? []) {
    if (!item || typeof item.id !== "string") continue;
    const lb = Number(item.lb);
    if (!Number.isFinite(lb) || lb <= 0) continue;
    quantities[item.id] = (quantities[item.id] ?? 0) + lb;
  }
  return quantities;
}

export function validateWaitlist(catalogCuts: CatalogCut[], input: WaitlistInput): ValidWaitlist | { error: string } {
  const name = String(input.name ?? "").trim();
  const email = String(input.email ?? "").trim();
  const phone = String(input.phone ?? "").trim();
  const notes = String(input.notes ?? "").trim();
  const plan = input.plan === "commitment" ? "commitment" : input.plan === "monthly" ? "monthly" : null;

  if (!name || name.length > 120) return { error: "Please enter your name." };
  if (!EMAIL_PATTERN.test(email) || email.length > 160) return { error: "Please enter a valid email." };
  if (phone && (phone.length < 7 || phone.length > 40)) return { error: "Please enter a valid phone number, or leave it blank." };
  if (!plan) return { error: "Choose month-to-month or the 12-month plan." };
  if (notes.length > 1000) return { error: "Please shorten the note." };

  const requested = quantitiesFromCuts(input.cuts);
  const known = new Set(catalogCuts.map((cut) => cut.id));
  for (const id of Object.keys(requested)) {
    if (!known.has(id)) return { error: "That box includes a cut that is not on the current list." };
  }

  if (premiumWeight(requested) > 3) {
    return { error: "Premium steaks are limited to 3 lb combined each month." };
  }
  const cuts = clampBox(catalogCuts, requested);
  const ids = new Set([...Object.keys(cuts), ...Object.keys(requested)]);
  for (const id of ids) {
    if ((cuts[id] ?? 0) !== (requested[id] ?? 0)) {
      return { error: "That box is outside the monthly cut limits." };
    }
  }
  const weightLb = boxWeight(cuts);
  const regularCents = boxCents(catalogCuts, cuts);
  if (weightLb <= 0) return { error: "Add cuts to your monthly box." };
  if (!meetsMinimum(weightLb, regularCents)) {
    return { error: "A monthly box needs at least 10 lb or $100." };
  }

  return {
    name,
    email,
    phone,
    plan,
    cuts,
    notes,
    weightLb,
    monthlyCents: plan === "commitment" ? commitmentCents(regularCents) : regularCents,
  };
}
