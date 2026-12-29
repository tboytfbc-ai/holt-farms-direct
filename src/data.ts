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
  price: number;
  ground: string;
  steaks: string;
  roasts: string;
  stew: string;
  duration: string;
  freezerSpace: string;
  freezerSize: string;
  freezerPrice: number;
};

export const DELIVERY_FEE = 250;

export const PACKAGES: BeefPackage[] = [
  {
    id: "quarter",
    name: "Quarter",
    formValue: "Quarter",
    weightLabel: "125 lb",
    quartersLabel: "1 quarter",
    price: 1555,
    ground: "58 lb",
    steaks: "29 lb",
    roasts: "24 lb",
    stew: "14 lb",
    duration: "about 12 weeks at 10 lb/wk",
    freezerSpace: "4–5 cu. ft.",
    freezerSize: "7.0 cu. ft.",
    freezerPrice: 249,
  },
  {
    id: "half",
    name: "Half",
    formValue: "Half",
    weightLabel: "250 lb",
    quartersLabel: "2 quarters",
    price: 3110,
    ground: "116 lb",
    steaks: "58 lb",
    roasts: "48 lb",
    stew: "28 lb",
    duration: "25 weeks at 10 lb/wk",
    freezerSpace: "8–10 cu. ft.",
    freezerSize: "10.3–10.4 cu. ft.",
    freezerPrice: 395,
  },
  {
    id: "three-quarter",
    name: "Three-Quarter",
    formValue: "Three-Quarter",
    weightLabel: "375 lb",
    quartersLabel: "3 quarters",
    price: 4670,
    ground: "174 lb",
    steaks: "87 lb",
    roasts: "72 lb",
    stew: "42 lb",
    duration: "about 37 weeks at 10 lb/wk",
    freezerSpace: "12–15 cu. ft.",
    freezerSize: "14.0–14.1 cu. ft.",
    freezerPrice: 495,
  },
  {
    id: "whole",
    name: "Whole",
    formValue: "Whole",
    weightLabel: "500 lb",
    quartersLabel: "4 quarters",
    price: 6225,
    ground: "232 lb",
    steaks: "116 lb",
    roasts: "96 lb",
    stew: "56 lb",
    duration: "50 weeks at 10 lb/wk",
    freezerSpace: "16–20 cu. ft.",
    freezerSize: "22.0 cu. ft.",
    freezerPrice: 895,
  },
];

export const FAQS = [
  {
    question: "What comes in a quarter?",
    answer:
      "Each quarter has 58 lb of ground beef in one-pound packs, 29 lb of assorted boneless steaks, 24 lb of roasts and 14 lb of stew beef. A half is two matching quarters, a three-quarter is three and a whole is four. These names describe package sizes. We count packaged beef, so you can plan freezer space.",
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
      "At 10 lb per week, a quarter lasts about 12 weeks, a half 25 weeks, a three-quarter about 37 weeks and a whole 50 weeks. If your household cooks 5 lb per week, each package lasts twice as long.",
  },
  {
    question: "What does the total include?",
    answer:
      "Processing and packaging are included. Package prices are $1,555 for a quarter, $3,110 for a half, $4,670 for a three-quarter and $6,225 for a whole. Pickup at the farm is the package price. Delivery adds a flat $250 to any order. Applicable tax is extra.",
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
      "Yes. A half is two quarter packages with the same weights. Choose one contact and one handoff. A half costs $3,110. Delivery adds a flat $250.",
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
