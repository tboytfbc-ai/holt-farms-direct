export type SitePage = "home" | "boxes" | "bulk" | "cuts" | "faq" | "subscribe";

export const SHOP_LINKS = [
  { href: "/boxes", label: "Beef Boxes", page: "boxes" },
  { href: "/bulk", label: "Bulk Beef", page: "bulk" },
  { href: "/cuts", label: "Pick Your Cuts", page: "cuts" },
  { href: "/subscribe", label: "Monthly Box", page: "subscribe" },
] as const;

const HASH_REDIRECTS: Record<string, string> = {
  shop: "/boxes",
  shares: "/bulk",
  cuts: "/cuts",
  faq: "/faq",
  "freezer-addon": "/bulk",
  freezer: "/bulk",
  "how-it-works": "/#about",
  "our-family": "/#about",
  order: "/boxes#order",
  top: "/",
};

export function pageFromPath(pathname: string): SitePage | "admin" | "order-success" | "order-cancel" | "unknown" {
  const path = pathname.replace(/\/$/, "") || "/";
  if (path === "/") return "home";
  if (path === "/boxes") return "boxes";
  if (path === "/bulk") return "bulk";
  if (path === "/cuts") return "cuts";
  if (path === "/faq") return "faq";
  if (path === "/subscribe") return "subscribe";
  if (path === "/admin") return "admin";
  if (path === "/order/success") return "order-success";
  if (path === "/order/cancel") return "order-cancel";
  return "unknown";
}

export function legacyHashRedirect(pathname: string, hash: string): string | null {
  const path = pathname.replace(/\/$/, "") || "/";
  if (path !== "/") return null;
  const key = hash.replace(/^#/, "");
  if (!key) return null;
  return HASH_REDIRECTS[key] ?? null;
}
