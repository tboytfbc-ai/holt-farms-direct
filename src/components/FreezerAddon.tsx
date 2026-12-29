import { isOrderable, type CatalogFreezer, type CatalogProduct } from "../../shared/catalog";
import { formatMoney } from "../money";

type FreezerAddonProps = {
  shares: CatalogProduct[];
  freezers: CatalogFreezer[];
};

export function FreezerAddon({ shares, freezers }: FreezerAddonProps) {
  return (
    <section id="freezer-addon" className="freezer-section">
      <div className="section">
        <div className="section-head">
          <span className="eyebrow">The Complete Freezer Package</span>
          <h2>Need a freezer with your share?</h2>
          <p>
            Matching freezers are an optional add-on for bulk shares. They are priced as listed and
            come with the beef at no extra delivery charge.
            {freezers.some((freezer) => freezer.price === null)
              ? " If a price is blank, request a freezer quote with your order."
              : ""}
          </p>
        </div>
        <div className="freezer-grid">
          {shares.map((share) => {
            const freezer = freezers.find((item) => item.shareId === share.id);
            if (!freezer) return null;
            const available = isOrderable(freezer.status);
            return (
              <article key={freezer.id} className="share-card freezer-card">
                <div className="share-header">
                  <h3>{share.name}</h3>
                  <div>{freezer.sizeCuFt} cu ft</div>
                </div>
                <div className="share-body">
                  <p className="freezer-size">{freezer.sizeCuFt} cu. ft. recommended</p>
                  <p className="freezer-price">
                    {!available
                      ? "Sold out"
                      : freezer.price === null
                        ? "Request a freezer quote"
                        : formatMoney(freezer.price)}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
