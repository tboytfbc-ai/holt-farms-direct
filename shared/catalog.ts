export type ItemStatus = "available" | "sold_out" | "preorder";
export type ProductKind = "box" | "share";

export type CutMixItem = {
  label: string;
  amount: string;
};

export type CatalogProduct = {
  id: string;
  kind: ProductKind;
  name: string;
  weightLabel: string;
  price: number;
  contents: string[];
  cutMix: CutMixItem[];
  photo: string;
  inventory: number | null;
  status: ItemStatus;
  sortOrder: number;
  depositPercent: number | null;
  depositAmount: number | null;
};

export type CatalogCut = {
  id: string;
  name: string;
  pricePerLb: number;
  status: ItemStatus;
  sortOrder: number;
};

export type CatalogFreezer = {
  id: string;
  shareId: string;
  name: string;
  sizeCuFt: number;
  price: number | null;
  status: ItemStatus;
};

export type Catalog = {
  deliveryFee: number;
  products: CatalogProduct[];
  cuts: CatalogCut[];
  freezers: CatalogFreezer[];
  source: "database" | "fallback";
};

export const DELIVERY_FEE = 250;
export const PLACEHOLDER_PHOTO = "/images/beef-cuts.webp";

export const PRODUCT_PHOTO_ALT: Record<string, string> = {
  "starter-box": "Five vacuum-sealed packs of ground beef arranged on a wooden table",
  "hamburger-box": "Ten vacuum-sealed packs of ground beef in two rows on a wooden table",
  "family-box": "Vacuum-sealed Family Box with ground beef packs, a roast, and two steaks on a wooden table",
  "grill-masters-box": "Vacuum-sealed Grill Master's Box with ground beef packs and assorted steaks on a wooden table",
  "freezer-filler": "Vacuum-sealed Freezer Filler with ground beef, roasts, steaks, and cubed stew beef on a wooden table",
  "homestead-box": "Open Homestead Box packed with vacuum-sealed ground beef, steaks, roasts, and a large roast",
  quarter: "Open chest freezer filled with vacuum-sealed quarter beef: ground beef, steaks, roasts, and stew beef",
  half: "Open chest freezer filled with vacuum-sealed half beef packs of ground beef, steaks, roasts, and stew cuts",
  "three-quarter": "Stacks of vacuum-sealed three-quarter beef packs, including ground beef, steaks, roasts, and a brisket",
  whole: "Open chest freezer packed with vacuum-sealed whole beef: ground beef, steaks, roasts, stew beef, and specialty cuts",
};

export function productPhotoAlt(id: string, name: string): string {
  return PRODUCT_PHOTO_ALT[id] ?? `${name} vacuum-sealed beef packages`;
}

export const DEFAULT_CATALOG: Catalog = {
  deliveryFee: DELIVERY_FEE,
  source: "fallback",
  products: [
    {
      id: "starter-box",
      kind: "box",
      name: "Starter Box",
      weightLabel: "5 lbs",
      price: 49,
      contents: ["5 lbs ground beef"],
      cutMix: [],
      photo: "/images/products/starter-box.webp",
      inventory: null,
      status: "available",
      sortOrder: 10,
      depositPercent: null,
      depositAmount: null,
    },
    {
      id: "hamburger-box",
      kind: "box",
      name: "Hamburger Box",
      weightLabel: "10 lbs",
      price: 95,
      contents: ["10 lbs ground beef"],
      cutMix: [],
      photo: "/images/products/hamburger-box.webp",
      inventory: null,
      status: "available",
      sortOrder: 20,
      depositPercent: null,
      depositAmount: null,
    },
    {
      id: "family-box",
      kind: "box",
      name: "Family Box",
      weightLabel: "15 lbs",
      price: 179,
      contents: ["10 lbs ground beef", "3 lbs roasts", "2 lbs steaks"],
      cutMix: [],
      photo: "/images/products/family-box.webp",
      inventory: null,
      status: "available",
      sortOrder: 30,
      depositPercent: null,
      depositAmount: null,
    },
    {
      id: "grill-masters-box",
      kind: "box",
      name: "Grill Master's Box",
      weightLabel: "15 lbs",
      price: 249,
      contents: ["7 lbs ground beef", "8 lbs assorted steaks"],
      cutMix: [],
      photo: "/images/products/grill-masters-box.webp",
      inventory: null,
      status: "available",
      sortOrder: 40,
      depositPercent: null,
      depositAmount: null,
    },
    {
      id: "freezer-filler",
      kind: "box",
      name: "Freezer Filler",
      weightLabel: "30 lbs",
      price: 379,
      contents: ["18 lbs ground beef", "6 lbs roasts", "4 lbs steaks", "2 lbs specialty cuts"],
      cutMix: [],
      photo: "/images/products/freezer-filler.webp",
      inventory: null,
      status: "available",
      sortOrder: 50,
      depositPercent: null,
      depositAmount: null,
    },
    {
      id: "homestead-box",
      kind: "box",
      name: "Homestead Box",
      weightLabel: "60 lbs",
      price: 759,
      contents: ["30 lbs ground beef", "12 lbs steaks", "12 lbs roasts", "6 lbs specialty cuts"],
      cutMix: [],
      photo: "/images/products/homestead-box.webp",
      inventory: null,
      status: "available",
      sortOrder: 60,
      depositPercent: null,
      depositAmount: null,
    },
    {
      id: "quarter",
      kind: "share",
      name: "Quarter Beef",
      weightLabel: "~125 lbs",
      price: 1625,
      contents: ["Approximate cut mix for a quarter share"],
      cutMix: [
        { label: "Ground beef", amount: "58 lb" },
        { label: "Assorted steaks", amount: "29 lb" },
        { label: "Roasts", amount: "24 lb" },
        { label: "Stew beef", amount: "14 lb" },
      ],
      photo: "/images/products/quarter.webp",
      inventory: null,
      status: "available",
      sortOrder: 110,
      depositPercent: 20,
      depositAmount: 325,
    },
    {
      id: "half",
      kind: "share",
      name: "Half Beef",
      weightLabel: "~250 lbs",
      price: 3250,
      contents: ["Approximate cut mix for a half share"],
      cutMix: [
        { label: "Ground beef", amount: "116 lb" },
        { label: "Assorted steaks", amount: "58 lb" },
        { label: "Roasts", amount: "48 lb" },
        { label: "Stew beef", amount: "28 lb" },
      ],
      photo: "/images/products/half.webp",
      inventory: null,
      status: "available",
      sortOrder: 120,
      depositPercent: 20,
      depositAmount: 650,
    },
    {
      id: "three-quarter",
      kind: "share",
      name: "Three-Quarter Beef",
      weightLabel: "~375 lbs",
      price: 4875,
      contents: ["Approximate cut mix for a three-quarter share"],
      cutMix: [
        { label: "Ground beef", amount: "174 lb" },
        { label: "Assorted steaks", amount: "87 lb" },
        { label: "Roasts", amount: "72 lb" },
        { label: "Stew beef", amount: "42 lb" },
      ],
      photo: "/images/products/three-quarter.webp",
      inventory: null,
      status: "available",
      sortOrder: 130,
      depositPercent: 20,
      depositAmount: 975,
    },
    {
      id: "whole",
      kind: "share",
      name: "Whole Beef",
      weightLabel: "~500 lbs",
      price: 6250,
      contents: ["Approximate cut mix for a whole share"],
      cutMix: [
        { label: "Ground beef", amount: "232 lb" },
        { label: "Assorted steaks", amount: "116 lb" },
        { label: "Roasts", amount: "96 lb" },
        { label: "Stew beef", amount: "56 lb" },
      ],
      photo: "/images/products/whole.webp",
      inventory: null,
      status: "available",
      sortOrder: 140,
      depositPercent: 20,
      depositAmount: 1250,
    },
  ],
  cuts: [
    { id: "ground-beef", name: "Ground beef", pricePerLb: 9.99, status: "available", sortOrder: 10 },
    { id: "stew-meat", name: "Stew meat", pricePerLb: 11.99, status: "available", sortOrder: 20 },
    { id: "chuck-roast", name: "Chuck roast", pricePerLb: 12.99, status: "available", sortOrder: 30 },
    { id: "round-roast", name: "Round roast", pricePerLb: 12.99, status: "available", sortOrder: 40 },
    { id: "short-ribs", name: "Short ribs", pricePerLb: 13.99, status: "available", sortOrder: 50 },
    { id: "brisket", name: "Brisket", pricePerLb: 14.99, status: "available", sortOrder: 60 },
    { id: "flank-steak", name: "Flank steak", pricePerLb: 18.99, status: "available", sortOrder: 70 },
    { id: "sirloin-steak", name: "Sirloin steak", pricePerLb: 19.99, status: "available", sortOrder: 80 },
    { id: "new-york-strip", name: "New York strip", pricePerLb: 25.99, status: "available", sortOrder: 90 },
    { id: "ribeye", name: "Ribeye", pricePerLb: 29.99, status: "available", sortOrder: 100 },
    { id: "filet-mignon", name: "Filet mignon", pricePerLb: 34.99, status: "available", sortOrder: 110 },
  ],
  freezers: [
    { id: "freezer-quarter", shareId: "quarter", name: "Quarter freezer", sizeCuFt: 5, price: null, status: "available" },
    { id: "freezer-half", shareId: "half", name: "Half freezer", sizeCuFt: 10, price: null, status: "available" },
    { id: "freezer-three-quarter", shareId: "three-quarter", name: "Three-quarter freezer", sizeCuFt: 15, price: null, status: "available" },
    { id: "freezer-whole", shareId: "whole", name: "Whole freezer", sizeCuFt: 20, price: null, status: "available" },
  ],
};

export function isOrderable(status: ItemStatus, inventory: number | null = null): boolean {
  if (status === "sold_out") return false;
  if (inventory !== null && inventory <= 0) return false;
  return true;
}

export function statusLabel(status: ItemStatus, inventory: number | null = null): string {
  if (!isOrderable(status, inventory)) return "Sold out";
  if (status === "preorder") return "Preorder";
  return "Available";
}
