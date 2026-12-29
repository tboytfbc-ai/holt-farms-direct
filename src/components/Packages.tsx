import {
  CUT_PRICES,
  PACKAGES,
  formatMoney,
  type Handoff,
  type PackageId,
} from "../data";
import { IconBeef, IconChevronDown, IconSnowflake } from "./Icons";

type PackagesProps = {
  handoff: Handoff;
  onHandoffChange: (handoff: Handoff) => void;
  onSelectPackage: (id: PackageId) => void;
  onJoinAvailability: () => void;
};

export function Packages({
  handoff,
  onHandoffChange,
  onSelectPackage,
  onJoinAvailability,
}: PackagesProps) {
  return (
    <section id="packages" className="section share-section">
      <div className="section-head">
        <span className="eyebrow">Beef packages</span>
        <h2>Start with a quarter.</h2>
        <p>
          Each quarter includes 130 lb of beef. A half doubles the pounds in each category, a
          three-quarter triples them and a whole includes four quarters. Assorted boneless steaks,
          such as ribeye, New York strip, filet and sirloin, come in a mix of thicknesses, plus
          ground beef in vacuum-sealed 1 lb packs.
        </p>
      </div>

      <div className="switch" role="group" aria-label="Delivery or pickup pricing">
        <button
          type="button"
          aria-pressed={handoff === "delivery"}
          onClick={() => onHandoffChange("delivery")}
        >
          Delivery Included
        </button>
        <button
          type="button"
          aria-pressed={handoff === "pickup"}
          onClick={() => onHandoffChange("pickup")}
        >
          Pickup (Save $125–$500)
        </button>
      </div>

      <div className="share-grid">
        {PACKAGES.map((pkg) => {
          const price = handoff === "delivery" ? pkg.delivered : pkg.pickup;
          return (
            <article key={pkg.id} className="share-card">
              <div className="share-header">
                <h3>{pkg.name}</h3>
                <div>
                  {pkg.weightLabel} · {pkg.quartersLabel}
                </div>
              </div>
              <div className="share-body">
                <div className="quote">
                  <strong data-package-price={pkg.id}>{formatMoney(price)}</strong>
                  <span>
                    {handoff === "delivery"
                      ? "delivered"
                      : `pickup · save ${formatMoney(pkg.savings)}`}
                  </span>
                </div>
                <dl className="cutlist">
                  <div className="cutrow">
                    <dt>Ground beef</dt>
                    <dd>{pkg.ground}</dd>
                  </div>
                  <div className="cutrow">
                    <dt>Assorted steaks</dt>
                    <dd>{pkg.steaks}</dd>
                  </div>
                  <div className="cutrow">
                    <dt>Roasts</dt>
                    <dd>{pkg.roasts}</dd>
                  </div>
                  <div className="cutrow">
                    <dt>Stew beef</dt>
                    <dd>{pkg.stew}</dd>
                  </div>
                </dl>
                <div className="duration">{pkg.duration}</div>
                <div className="space">
                  <IconSnowflake />
                  {pkg.freezerSpace} freezer space
                </div>
                <button type="button" className="btn full" onClick={() => onSelectPackage(pkg.id)}>
                  Select Package
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <p className="fine">
        Holt Farms Direct sells complete packages. Processing and packaging are included. Delivery
        prices cover scheduled stops on approved routes. Save $125 per quarter with pickup in
        Laclede County near Richland, Missouri. Applicable tax is extra.
      </p>

      <details className="rate-guide">
        <summary>
          See prices by cut <IconChevronDown size={19} />
        </summary>
        <p>
          These per-pound values help you compare cuts. Your package price stays fixed even when the
          boneless steak assortment varies. We’ll confirm your cut list before you commit.
        </p>
        <dl>
          {CUT_PRICES.map((row) => (
            <div className="cutrow" key={row.cut}>
              <dt>{row.cut}</dt>
              <dd>{row.price}</dd>
            </div>
          ))}
        </dl>
        <p>
          We sell by the package. Everyday steaks include sirloin, flank and flat iron. Brisket and
          short ribs are listed for reference and are included only when confirmed.
        </p>
      </details>

      <aside className="batch-invite">
        <IconBeef size={34} />
        <div>
          <h3>Open to a package that’s already cut?</h3>
          <p>
            We process a whole animal at a time. If another family orders a half, we may have a half
            available. Get the cut list, weight, price and dates by email before you decide.
          </p>
        </div>
        <button type="button" className="btn" onClick={onJoinAvailability}>
          Join the availability list
        </button>
      </aside>
    </section>
  );
}
