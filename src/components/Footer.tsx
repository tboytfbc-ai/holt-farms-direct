import { CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_HREF } from "../data";

export function Footer() {
  return (
    <footer>
      <div className="footer-main">
        <div>
          <a href="/" className="farm-logo-footer" aria-label="Holt Farms home">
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
          <a href="/boxes">Beef Boxes</a>
          <a href="/bulk">Bulk Beef</a>
          <a href="/cuts">Pick Your Cuts</a>
          <a href="/subscribe">Monthly Box</a>
          <a href="/faq">FAQ</a>
          <a href="/#about">Our Family</a>
          <a href="/boxes#order">Request a Package</a>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© 2026 Holt Farms. Beef sales and fulfillment by Holt Farms Direct.</span>
      </div>
    </footer>
  );
}
