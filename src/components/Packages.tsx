import { DELIVERY_FEE, PACKAGES, formatMoney, type PackageId } from "../data";
import { IconBeef, IconSnowflake } from "./Icons";

type PackagesProps = {
  onSelectPackage: (id: PackageId) => void;
  onJoinAvailability: () => void;
};

export function Packages({ onSelectPackage, onJoinAvailability }: PackagesProps) {
  return (
    <section id="packages" className="section share-section">
      <div className="section-head">
        <span className="eyebrow">Beef packages</span>
        <h2>Start with a quarter.</h2>
        <p>
          Each quarter includes 125 lb of beef. A half doubles the pounds in each category, a
          three-quarter triples them and a whole includes four quarters. Assorted boneless steaks,
          such as ribeye, New York strip, filet and sirloin, come in a mix of thicknesses, plus
          ground beef in vacuum-sealed 1 lb packs.
        </p>
        <p>Pickup at the farm, or add delivery for a flat {formatMoney(DELIVERY_FEE)}.</p>
      </div>

      <div className="share-grid">
        {PACKAGES.map((pkg) => (
          <article key={pkg.id} className="share-card">
            <div className="share-header">
              <h3>{pkg.name}</h3>
              <div>
                {pkg.weightLabel} · {pkg.quartersLabel}
              </div>
            </div>
            <div className="share-body">
              <div className="quote">
                <strong data-package-price={pkg.id}>{formatMoney(pkg.price)}</strong>
                <span>+ {formatMoney(DELIVERY_FEE)} delivery, or free farm pickup.</span>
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
        ))}
      </div>

      <p className="fine">
        Holt Farms Direct sells complete packages. Processing and packaging are included. Pickup at
        the farm is the package price. Delivery is a flat {formatMoney(DELIVERY_FEE)} on approved
        routes in Laclede County near Richland, Missouri. Applicable tax is extra.
      </p>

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
