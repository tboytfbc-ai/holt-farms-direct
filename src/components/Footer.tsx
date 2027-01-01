import { CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_HREF } from "../data";

export function Footer({ subscribePage = false }: { subscribePage?: boolean }) {
  const prefix = subscribePage ? "/" : "";
  return (
    <footer>
      <div className="footer-main">
        <div>
          <a href={subscribePage ? "/" : "#top"} className="farm-logo-footer" aria-label="Holt Farms home">
            <img src="/images/Holt-Farms-HF-Mark.png" alt="HF" width={180} height={180} />
          </a>
          <p className="farm-signature">Holt Farms</p>
          <p>Sold and delivered by Holt Farms Direct</p>
        </div>
        <div>
          <a className="footer-email" href={`mailto:${CONTACT_EMAIL}`}>
            {CONTACT_EMAIL}
          </a>
          <br />
          <a className="footer-phone" href={CONTACT_PHONE_HREF}>
            {CONTACT_PHONE}
          </a>
        </div>
        <div className="footer-links">
          <a href={`${prefix}#shop`}>Shop</a>
          <a href={`${prefix}#shares`}>Shares</a>
          <a href={`${prefix}#cuts`}>Cuts</a>
          <a href={`${prefix}#freezer-addon`}>Freezer</a>
          <a href="/subscribe">Monthly Box</a>
          <a href={`${prefix}#how-it-works`}>How It Works</a>
          <a href={`${prefix}#our-family`}>Our Family</a>
          <a href={`${prefix}#faq`}>FAQ</a>
          <a href={`${prefix}#order`}>Request a Package</a>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 Holt Farms. Beef sales and fulfillment by Holt Farms Direct.</span>
      </div>
    </footer>
  );
}
