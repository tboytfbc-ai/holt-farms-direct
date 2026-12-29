import {
  isOrderable,
  type Catalog,
  type CatalogFreezer,
  type CatalogProduct,
} from "./catalog.ts";

export type CartProductLine = { id: string; qty: number };
export type CartCutLine = { id: string; lb: number };

export type CartInput = {
  products: CartProductLine[];
  cuts: CartCutLine[];
  handoff: "delivery" | "pickup";
  freezer: boolean;
};

export type PricedLine = {
  id: string;
  kind: "box" | "share" | "cut";
  name: string;
  qty: number;
  unitPrice: number;
  lineTotal: number;
  deposit: number;
  checkoutAmount: number;
};

export type OrderQuote = {
  lines: PricedLine[];
  handoff: "delivery" | "pickup";
  deliveryFee: number;
  freezer: CatalogFreezer | null;
  freezerQuote: boolean;
  freezerPrice: number | null;
  checkoutDue: number;
  balanceDue: number;
  orderTotal: number;
  hasShare: boolean;
};

export const MAX_CUT_LB = 200;
export const MAX_BOX_QTY = 10;

export const CUT_LIMIT_MESSAGE =
  "Each cut is limited to 200 lb. For larger amounts, choose a bulk share instead.";
export const CUT_WHOLE_POUND_MESSAGE = "Enter whole pounds, at least 1 lb per cut.";
export const BOX_LIMIT_MESSAGE = "Each box is limited to 10.";

export function shareDeposit(product: CatalogProduct): number {
  if (product.kind !== "share") return 0;
  if (product.depositAmount !== null && Number.isFinite(product.depositAmount)) {
    return Math.round(product.depositAmount);
  }
  const percent = product.depositPercent ?? 20;
  return Math.round((product.price * percent) / 100);
}

export function quoteOrder(catalog: Catalog, cart: CartInput): OrderQuote {
  const lines: PricedLine[] = [];

  for (const item of cart.products) {
    const product = catalog.products.find((entry) => entry.id === item.id);
    if (!product) throw new Error(`Unknown product: ${item.id}`);
    if (!isOrderable(product.status, product.inventory)) {
      throw new Error(`${product.name} is sold out.`);
    }
    const qty = Math.max(0, Math.floor(item.qty));
    if (qty < 1) continue;
    if (product.kind === "box" && qty > MAX_BOX_QTY) {
      throw new Error(BOX_LIMIT_MESSAGE);
    }
    const lineTotal = product.price * qty;
    const deposit = product.kind === "share" ? shareDeposit(product) * qty : lineTotal;
    lines.push({
      id: product.id,
      kind: product.kind,
      name: product.name,
      qty,
      unitPrice: product.price,
      lineTotal,
      deposit: product.kind === "share" ? shareDeposit(product) * qty : 0,
      checkoutAmount: deposit,
    });
  }

  for (const item of cart.cuts) {
    const cut = catalog.cuts.find((entry) => entry.id === item.id);
    if (!cut) throw new Error(`Unknown cut: ${item.id}`);
    if (!isOrderable(cut.status)) throw new Error(`${cut.name} is sold out.`);
    const lb = Number(item.lb);
    if (!Number.isFinite(lb) || lb <= 0) continue;
    if (!Number.isInteger(lb) || lb < 1) {
      throw new Error(CUT_WHOLE_POUND_MESSAGE);
    }
    if (lb > MAX_CUT_LB) {
      throw new Error(CUT_LIMIT_MESSAGE);
    }
    const lineTotal = Math.round(cut.pricePerLb * lb * 100) / 100;
    lines.push({
      id: cut.id,
      kind: "cut",
      name: cut.name,
      qty: lb,
      unitPrice: cut.pricePerLb,
      lineTotal,
      deposit: 0,
      checkoutAmount: lineTotal,
    });
  }

  if (!lines.length) throw new Error("Add at least one box, share, or cut.");

  const shareLines = lines.filter((line) => line.kind === "share");
  const hasShare = shareLines.length > 0;
  let freezer: CatalogFreezer | null = null;
  if (cart.freezer) {
    if (!hasShare) throw new Error("A matching freezer is only available with a bulk share.");
    const shareIds = shareLines.map((line) => line.id);
    const rank = ["whole", "three-quarter", "half", "quarter"];
    const shareId = rank.find((id) => shareIds.includes(id)) ?? shareLines[0].id;
    freezer = catalog.freezers.find((entry) => entry.shareId === shareId) ?? null;
    if (!freezer) throw new Error("No matching freezer is configured for that share.");
    if (!isOrderable(freezer.status)) throw new Error("The matching freezer is sold out.");
  }

  const deliveryFee = cart.handoff === "delivery" ? catalog.deliveryFee : 0;
  const freezerPrice = freezer && freezer.price !== null ? freezer.price : null;
  const freezerQuote = Boolean(freezer && freezer.price === null);
  const checkoutDue = roundMoney(lines.reduce((sum, line) => sum + line.checkoutAmount, 0));
  const merchandise = roundMoney(lines.reduce((sum, line) => sum + line.lineTotal, 0));
  const balanceDue = roundMoney(merchandise - checkoutDue + deliveryFee + (freezerPrice ?? 0));
  const orderTotal = roundMoney(checkoutDue + balanceDue);

  return {
    lines,
    handoff: cart.handoff,
    deliveryFee,
    freezer,
    freezerQuote,
    freezerPrice,
    checkoutDue,
    balanceDue,
    orderTotal,
    hasShare,
  };
}

export function roundMoney(value: number): number {
  return Math.round(value * 100) / 100;
}
