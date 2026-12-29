import { isOrderable, productPhotoAlt, statusLabel, type CatalogProduct } from "../../shared/catalog";
import { shareDeposit } from "../../shared/pricing";
import { formatMoney } from "../money";
import { ProductPhoto } from "./ProductPhoto";

type SharesProps = {
  shares: CatalogProduct[];
  deliveryFee: number;
  onAdd: (id: string) => void;
};

export function Shares({ shares, deliveryFee, onAdd }: SharesProps) {
  return (
    <section id="shares" className="section share-section">
      <div className="section-head">
        <span className="eyebrow">Bulk Beef Shares</span>
        <h2>Stock your freezer.</h2>
        <p>
          Pickup at the farm, or add delivery for a flat {formatMoney(deliveryFee)}. Share weights are
          estimated packaged weight. Actual packaged weights vary by animal and cut choices, with no
          yield guarantees.
        </p>
      </div>

      <div className="share-grid">
        {shares.map((share) => {
          const orderable = isOrderable(share.status, share.inventory);
          return (
            <article key={share.id} className="share-card">
              <ProductPhoto src={share.photo} alt={productPhotoAlt(share.id, share.name)} />
              <div className="share-header">
                <h3>{share.name}</h3>
                <div>{share.weightLabel} estimated packaged weight</div>
              </div>
              <div className="share-body">
                <span className={`status-badge status-${orderable ? share.status : "sold_out"}`}>
                  {statusLabel(share.status, share.inventory)}
                </span>
                <div className="quote">
                  <strong>{formatMoney(share.price)}</strong>
                  <span>
                    {formatMoney(shareDeposit(share))} deposit · balance due at handoff
                  </span>
                </div>
                <dl className="cutlist">
                  {share.cutMix.map((item) => (
                    <div className="cutrow" key={item.label}>
                      <dt>{item.label}</dt>
                      <dd>{item.amount}</dd>
                    </div>
                  ))}
                </dl>
                <p className="fine">Approximate cut mix.</p>
                <button
                  type="button"
                  className="btn full"
                  disabled={!orderable}
                  onClick={() => onAdd(share.id)}
                >
                  {orderable ? "Add to order" : "Sold out"}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
