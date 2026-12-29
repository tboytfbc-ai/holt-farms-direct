import type { Catalog, CutMixItem } from "../shared/catalog";

export const CONTACT_EMAIL = "sales@holtfarmsdirect.com";
export const CONTACT_PHONE = "(573) 691-9187";
export const CONTACT_PHONE_HREF = "tel:+15736919187";

export type Handoff = "delivery" | "pickup";

export type FaqItem = {
  question: string;
  answer: string;
};

function formatCutMix(cutMix: CutMixItem[]): string {
  const parts = cutMix.map((item) => `${item.amount} ${item.label.toLowerCase()}`);
  if (parts.length === 0) return "";
  if (parts.length === 1) return parts[0];
  return `${parts.slice(0, -1).join(", ")}, and ${parts[parts.length - 1]}`;
}

function quarterShareAnswer(catalog: Catalog): string {
  const quarter = catalog.products.find((product) => product.id === "quarter");
  const weight = (quarter?.weightLabel ?? "~125 lbs").replace(/^~/, "");
  const mix = formatCutMix(quarter?.cutMix ?? []);
  const mixSentence = mix
    ? `The approximate cut mix is ${mix}.`
    : "The approximate cut mix is listed on the share card.";
  return `A quarter share is about ${weight} estimated packaged weight. ${mixSentence} A half, three-quarter, and whole use the same mix in matching multiples. These figures are approximate.`;
}

function freezerAnswer(catalog: Catalog): string {
  const priced = "Matching freezers are an optional add-on for bulk shares only. They are priced as listed and come with the beef at no extra delivery charge.";
  const hasBlankPrice = catalog.freezers.some((freezer) => freezer.price === null);
  if (!hasBlankPrice) return priced;
  return `${priced} If a freezer price is blank, you can request a freezer quote with your order. A quote does not add a charge.`;
}

export function faqsFromCatalog(catalog: Catalog): FaqItem[] {
  return [
    {
      question: "What can I order?",
      answer:
        "Everyday boxes start at 5 lbs. Bulk shares are Quarter, Half, Three-Quarter, and Whole Beef, listed by estimated packaged weight. Individual cuts are sold by the pound. Actual packaged weights vary by animal and cut choices, and there is no yield guarantee.",
    },
    {
      question: "What comes in a quarter share?",
      answer: quarterShareAnswer(catalog),
    },
    {
      question: "How do deposits work?",
      answer:
        "Everyday boxes and individual cuts are paid in full at checkout. Bulk shares take a deposit at checkout. Deposits reserve your share and are refundable until your processing date is scheduled. The remaining share balance, plus delivery if you chose it and a freezer if it has a price, is due at pickup or delivery.",
    },
    {
      question: "How are individual cuts weighed?",
      answer:
        "Cuts are sold by the pound at the listed price. Final weight can vary slightly, and any adjustment is settled at pickup.",
    },
    {
      question: "Can I add a freezer?",
      answer: freezerAnswer(catalog),
    },
    {
      question: "How do pickup and delivery work?",
      answer:
        "Pickup is at the farm near Richland, Missouri. Delivery is a flat $250 and is collected with the balance at handoff, not at checkout. Everyday boxes are farm pickup, or they can ride along on a bulk-share delivery.",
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
  ];
}

export const NAV_LINKS = [
  { href: "#shop", label: "Shop" },
  { href: "#shares", label: "Shares" },
  { href: "#cuts", label: "Cuts" },
  { href: "#how-it-works", label: "How It Works" },
  { href: "#our-family", label: "Our Family" },
  { href: "#faq", label: "FAQ" },
] as const;
