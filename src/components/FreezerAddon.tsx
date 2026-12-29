import { PACKAGES, formatMoney, type PackageId } from "../data";

type FreezerAddonProps = {
  onAddWithPackage: (id: PackageId) => void;
};

const HIGHLIGHTS = [
  "Delivered right alongside your beef.",
  "Brand-new, with the manufacturer warranty passed directly to you.",
  "No need to borrow a truck or haul it yourself.",
];

export function FreezerAddon({ onAddWithPackage }: FreezerAddonProps) {
  return (
    <section id="freezer-addon" className="freezer-section">
      <div className="section">
        <div className="section-head">
          <span className="eyebrow">Deep freezer add-on</span>
          <h2>Need a Freezer? We’ll Bring One With Your Beef.</h2>
          <p>
            If freezer space is the thing holding you back, we can bring a brand-new deep freezer
            with your Holt Farms beef. We’ll size it to your order and set it down right alongside
            the delivery.
          </p>
        </div>

        <div className="freezer-grid">
          {PACKAGES.map((pkg) => (
            <article key={pkg.id} className="share-card freezer-card">
              <div className="share-header">
                <h3>{pkg.name}</h3>
                <div>{pkg.weightLabel}</div>
              </div>
              <div className="share-body">
                <p className="freezer-size">{pkg.freezerSize} deep freezer</p>
                <p className="freezer-price">{formatMoney(pkg.freezerPrice)}</p>
                <button
                  type="button"
                  className="btn full"
                  onClick={() => onAddWithPackage(pkg.id)}
                >
                  Add With Package
                </button>
              </div>
            </article>
          ))}
        </div>

        <ul className="freezer-highlights">
          {HIGHLIGHTS.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
