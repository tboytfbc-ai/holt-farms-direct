import { isOrderable, statusLabel, type CatalogProduct } from "../../shared/catalog";
import { formatMoney } from "../money";
import { ProductVisual } from "./ProductVisual";

type ShopProps = {
  boxes: CatalogProduct[];
  onAdd: (id: string) => void;
};

export function Shop({ boxes, onAdd }: ShopProps) {
  return (
    <section id="shop" className="section share-section">
      <div className="section-head">
        <span className="eyebrow">Shop</span>
        <h2>Beef for every family.</h2>
        <p className="shop-subhead">Choose a box that fits your family, your freezer and your budget.</p>
        <p>Our goal is to make farm-direct beef accessible to every family, regardless of their budget or freezer size.</p>
      </div>

      <div className="shop-block">
        <h3>Everyday Beef Packages</h3>
        <p className="fine">
          Everyday boxes are farm pickup near Richland, or they can ride along on a bulk-share delivery.
        </p>
        <div className="share-grid shop-grid">
          {boxes.map((box) => {
            const orderable = isOrderable(box.status, box.inventory);
            return (
              <article key={box.id} className="share-card">
                <ProductVisual product={box} />
                <div className="share-header">
                  <h3>{box.name}</h3>
                  <div>{box.weightLabel}</div>
                </div>
                <div className="share-body">
                  <span className={`status-badge status-${orderable ? box.status : "sold_out"}`}>
                    {statusLabel(box.status, box.inventory)}
                  </span>
                  <div className="quote">
                    <strong>{formatMoney(box.price)}</strong>
                  </div>
                  {box.description ? <p className="fine">{box.description}</p> : null}
                  <ul className="contents-list">
                    {box.contents.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                  <button
                    type="button"
                    className="btn full"
                    disabled={!orderable}
                    onClick={() => onAdd(box.id)}
                  >
                    {orderable ? "Add to order" : "Sold out"}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
