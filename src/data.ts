export const CONTACT_EMAIL = "sales@holtfarmsdirect.com";
export const CONTACT_PHONE = "(573) 691-9187";
export const CONTACT_PHONE_HREF = "tel:+15736919187";

export type PackageId = "quarter" | "half" | "three-quarter" | "whole";
export type PackageChoice = PackageId | "availability";
export type Handoff = "delivery" | "pickup";

export type BeefPackage = {
  id: PackageId;
  name: string;
  formValue: string;
  weightLabel: string;
  quartersLabel: string;
  delivered: number;
  pickup: number;
  savings: number;
  ground: string;
  steaks: string;
  roasts: string;
  stew: string;
  duration: string;
  freezerSpace: string;
  freezerSize: string;
  freezerPrice: number;
};

export const PACKAGES: BeefPackage[] = [
  {
    id: "quarter",
    name: "Quarter",
    formValue: "Quarter",
    weightLabel: "130 lb",
    quartersLabel: "1 quarter",
    delivered: 1795,
    pickup: 1670,
    savings: 125,
    ground: "60 lb",
    steaks: "30 lb",
    roasts: "25 lb",
    stew: "15 lb",
    duration: "13 weeks at 10 lb/wk",
    freezerSpace: "4–5 cu. ft.",
    freezerSize: "7.0 cu. ft.",
    freezerPrice: 249,
  },
  {
    id: "half",
    name: "Half",
    formValue: "Half",
    weightLabel: "260 lb",
    quartersLabel: "2 quarters",
    delivered: 3495,
    pickup: 3245,
    savings: 250,
    ground: "120 lb",
    steaks: "60 lb",
    roasts: "50 lb",
    stew: "30 lb",
    duration: "26 weeks at 10 lb/wk",
    freezerSpace: "8–10 cu. ft.",
    freezerSize: "10.3–10.4 cu. ft.",
    freezerPrice: 395,
  },
  {
    id: "three-quarter",
    name: "Three-Quarter",
    formValue: "Three-Quarter",
    weightLabel: "390 lb",
    quartersLabel: "3 quarters",
    delivered: 5195,
    pickup: 4820,
    savings: 375,
    ground: "180 lb",
    steaks: "90 lb",
    roasts: "75 lb",
    stew: "45 lb",
    duration: "39 weeks at 10 lb/wk",
    freezerSpace: "12–15 cu. ft.",
    freezerSize: "14.0–14.1 cu. ft.",
    freezerPrice: 495,
  },
  {
    id: "whole",
    name: "Whole",
    formValue: "Whole",
    weightLabel: "520 lb",
    quartersLabel: "4 quarters",
    delivered: 6795,
    pickup: 6295,
    savings: 500,
    ground: "240 lb",
    steaks: "120 lb",
    roasts: "100 lb",
    stew: "60 lb",
    duration: "52 weeks at 10 lb/wk",
    freezerSpace: "16–20 cu. ft.",
    freezerSize: "22.0 cu. ft.",
    freezerPrice: 895,
  },
];

export const CUT_PRICES = [
  { cut: "Ground beef", price: "$9.25/lb" },
  { cut: "Roasts", price: "$12/lb" },
  { cut: "Stew beef", price: "$10/lb" },
  { cut: "Brisket & short ribs", price: "$13/lb" },
  { cut: "Everyday steaks", price: "$16/lb" },
  { cut: "New York strip", price: "$25/lb" },
  { cut: "Ribeye", price: "$28/lb" },
  { cut: "Filet mignon", price: "$36/lb" },
] as const;

export const FAQS = [
  {
    question: "What comes in a quarter?",
    answer:
      "Each quarter has 60 lb of ground beef in one-pound packs, 30 lb of assorted boneless steaks, 25 lb of roasts and 15 lb of stew beef. A half is two matching quarters, a three-quarter is three and a whole is four. These names describe package sizes. We count packaged beef, so you can plan freezer space.",
  },
  {
    question: "What if I want beef that’s already cut?",
    answer:
      "We process a whole animal at a time. If one family orders a half, the other half may become available. Join the availability list and we can email you the actual cuts, package sizes, price and handoff dates. You can decide after you see the details. Every package follows our standard cut plan.",
  },
  {
    question: "How is my beef cut and packaged?",
    answer:
      "Assorted boneless steaks, such as ribeye, New York strip, filet and sirloin, in a mix of thicknesses, plus ground beef in vacuum-sealed 1 lb packs. All steaks are boneless, so we do not offer bone-in T-bones or porterhouse steaks. We use a standard cut plan, not individual custom cuts. The exact assortment and thicknesses are confirmed with your order.",
  },
  {
    question: "How long will it last?",
    answer:
      "At 10 lb per week, a quarter lasts 13 weeks, a half 26 weeks, a three-quarter 39 weeks and a whole 52 weeks. If your household cooks 5 lb per week, each package lasts twice as long.",
  },
  {
    question: "What does the total include?",
    answer:
      "Processing, packaging and scheduled delivery on an approved Central Missouri route are included. We sell complete packages at fixed prices. Pickup saves $125 per quarter, $250 per half, $375 per three-quarter and $500 per whole. Applicable tax is extra.",
  },
  {
    question: "How much room should I leave?",
    answer:
      "Allow about 4–5 cubic feet for a quarter, 8–10 for a half, 12–15 for a three-quarter and 16–20 for a whole. Shelves and irregular packages may take up more space. If freezer space is the holdup, we can bring a brand-new deep freezer sized to your order and set it down with the delivery. We’ll confirm availability and the exact model before you pay.",
  },
  {
    question: "How are your cattle raised?",
    answer:
      "Our cattle are grass raised and grain finished to develop flavorful marbling. We do not administer growth-promoting hormones. If veterinary treatment is needed, we require the appropriate medication withdrawal periods before processing. Learn more under Our Family.",
  },
  {
    question: "Who am I buying from?",
    answer:
      "Holt Farms is our family farm in Central Missouri. We raise the cattle. Holt Farms Direct sells the beef, takes payment and coordinates pickup or delivery. You’ll see Holt Farms Direct on your order confirmation and receipt.",
  },
  {
    question: "How can I pay?",
    answer:
      "You can arrange cash or a check directly with Holt Farms Direct. For a credit or debit card, ask us about a secure payment link for your confirmed order. Our pay-over-time option is still in setup. You can request an update without applying for credit.",
  },
  {
    question: "When is payment due?",
    answer:
      "Requesting a package is free. We’ll confirm availability, the order total, pickup or delivery, and cancellation terms in writing before taking payment.",
  },
  {
    question: "Can two families split a half?",
    answer:
      "Yes. A half is two quarter packages with the same weights. Choose one contact and one handoff. A half costs $3,495 delivered or $3,245 with pickup. You save $250 when you pick up the half together.",
  },
] as const;

export const NAV_LINKS = [
  { href: "#packages", label: "Packages" },
  { href: "#freezer-addon", label: "Freezer Add-On" },
  { href: "#how-it-works", label: "How It Works" },
  { href: "#our-family", label: "Our Family" },
  { href: "#faq", label: "FAQ" },
] as const;

export function getPackage(id: PackageId): BeefPackage {
  const found = PACKAGES.find((item) => item.id === id);
  if (!found) {
    throw new Error(`Unknown package: ${id}`);
  }
  return found;
}

export function formatMoney(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function packageFromFormValue(value: string): PackageChoice | "" {
  if (value === "Already-Cut Availability List") return "availability";
  const found = PACKAGES.find((item) => item.formValue === value);
  return found?.id ?? "";
}

export function formValueFromPackage(choice: PackageChoice | ""): string {
  if (choice === "availability") return "Already-Cut Availability List";
  if (!choice) return "";
  return getPackage(choice).formValue;
}
