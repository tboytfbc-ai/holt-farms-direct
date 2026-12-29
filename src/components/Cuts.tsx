import { isOrderable, statusLabel, type CatalogCut } from "../../shared/catalog";
import { formatMoney } from "../money";

type CutsProps = {
  cuts: CatalogCut[];
  quantities: Record<string, number>;
  onQuantityChange: (id: string, lb: number) => void;
};

export function Cuts({ cuts, quantities, onQuantityChange }: CutsProps) {
  return (
    <section id="cuts" className="section">
      <div className="section-head">
        <span className="eyebrow">Individual Beef Cuts</span>
        <h2>Order cuts by the pound.</h2>
        <p>
          Cuts are sold by the pound at the listed price. Final weight can vary slightly, and
          adjustments are settled at pickup.
        </p>
      </div>
      <div className="cuts-list">
        {cuts.map((cut) => {
          const orderable = isOrderable(cut.status);
          return (
            <label key={cut.id} className="cut-card">
              <span>
                <strong>{cut.name}</strong>
                <em>{formatMoney(cut.pricePerLb)} per lb</em>
              </span>
              <span className={`status-badge status-${orderable ? cut.status : "sold_out"}`}>
                {statusLabel(cut.status)}
              </span>
              <input
                type="number"
                min="0"
                step="0.5"
                inputMode="decimal"
                disabled={!orderable}
                value={quantities[cut.id] ?? ""}
                placeholder="lb"
                onChange={(event) => onQuantityChange(cut.id, Number(event.target.value))}
                aria-label={`${cut.name} pounds`}
              />
            </label>
          );
        })}
      </div>
    </section>
  );
}
