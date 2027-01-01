import { SHOP_LINKS, type SitePage } from "../routes";

export function ShopSwitch({ current }: { current: SitePage }) {
  const links = SHOP_LINKS.filter((link) => link.page !== current);
  return (
    <nav className="shop-switch" aria-label="Other ways to shop">
      {links.map((link) => (
        <a key={link.href} href={link.href}>
          {link.label}
        </a>
      ))}
    </nav>
  );
}
