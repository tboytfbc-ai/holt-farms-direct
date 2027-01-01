import type { Handoff } from "./data";

export const ORDER_STORAGE_KEY = "holt-farms-order";

export type StoredOrder = {
  quantities: Record<string, number>;
  cutPounds: Record<string, number>;
  handoff: Handoff;
  freezerAddon: boolean;
};

const EMPTY_ORDER: StoredOrder = {
  quantities: {},
  cutPounds: {},
  handoff: "pickup",
  freezerAddon: false,
};

function positiveInts(value: unknown): Record<string, number> {
  if (!value || typeof value !== "object") return {};
  const next: Record<string, number> = {};
  for (const [id, raw] of Object.entries(value as Record<string, unknown>)) {
    const qty = typeof raw === "number" ? raw : Number(raw);
    if (!id || !Number.isFinite(qty) || qty <= 0) continue;
    next[id] = Math.floor(qty);
  }
  return next;
}

export function loadOrder(): StoredOrder {
  try {
    const raw = localStorage.getItem(ORDER_STORAGE_KEY);
    if (!raw) return { ...EMPTY_ORDER };
    const parsed = JSON.parse(raw) as Partial<StoredOrder>;
    return {
      quantities: positiveInts(parsed.quantities),
      cutPounds: positiveInts(parsed.cutPounds),
      handoff: parsed.handoff === "delivery" ? "delivery" : "pickup",
      freezerAddon: parsed.freezerAddon === true,
    };
  } catch {
    return { ...EMPTY_ORDER };
  }
}

export function saveOrder(order: StoredOrder): void {
  try {
    localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(order));
  } catch {
    // Private mode or a full store should not block ordering.
  }
}
