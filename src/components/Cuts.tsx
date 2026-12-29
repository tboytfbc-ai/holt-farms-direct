import { useState } from "react";
import { isOrderable, statusLabel, type CatalogCut } from "../../shared/catalog";
import { CUT_LIMIT_MESSAGE, CUT_WHOLE_POUND_MESSAGE, MAX_CUT_LB } from "../../shared/pricing";
import { formatMoney } from "../money";

type CutsProps = {
  cuts: CatalogCut[];
  quantities: Record<string, number>;
  onAddCut: (id: string, lb: number) => void;
};

function cutError(value: string): string | null {
  const trimmed = value.trim();
  if (!/^\d+$/.test(trimmed)) return CUT_WHOLE_POUND_MESSAGE;
  const lb = Number(trimmed);
  if (lb < 1) return CUT_WHOLE_POUND_MESSAGE;
  if (lb > MAX_CUT_LB) return CUT_LIMIT_MESSAGE;
  return null;
}

export function Cuts({ cuts, quantities, onAddCut }: CutsProps) {
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [added, setAdded] = useState<Record<string, string>>({});

  function addCut(cut: CatalogCut) {
    const draft = drafts[cut.id] ?? "";
    const error = cutError(draft);
    if (error) {
      setErrors((current) => ({ ...current, [cut.id]: error }));
      setAdded((current) => ({ ...current, [cut.id]: "" }));
      return;
    }
    const lb = Number(draft);
    const next = (quantities[cut.id] ?? 0) + lb;
    if (next > MAX_CUT_LB) {
      setErrors((current) => ({ ...current, [cut.id]: CUT_LIMIT_MESSAGE }));
      setAdded((current) => ({ ...current, [cut.id]: "" }));
      return;
    }
    onAddCut(cut.id, next);
    setErrors((current) => ({ ...current, [cut.id]: "" }));
    setAdded((current) => ({
      ...current,
      [cut.id]: `Added ${lb} lb ${cut.name}. ${next} lb now in your order.`,
    }));
  }

  return (
    <section id="cuts" className="section">
      <div className="section-head">
        <span className="eyebrow">Individual Beef Cuts</span>
        <h2>Order cuts by the pound.</h2>
        <p>
          Cuts are sold by the pound at the listed price. Enter whole pounds, up to {MAX_CUT_LB} lb
          per cut, then add them to your order. Final weight can vary slightly, and adjustments are
          settled at pickup.
        </p>
      </div>
      <div className="cuts-list">
        {cuts.map((cut) => {
          const orderable = isOrderable(cut.status);
          const inOrder = quantities[cut.id] ?? 0;
          return (
            <div key={cut.id} className="cut-card">
              <span>
                <strong>{cut.name}</strong>
                <em>{formatMoney(cut.pricePerLb)} per lb</em>
                {inOrder > 0 ? <em className="cut-in-order">{inOrder} lb in your order</em> : null}
              </span>
              <span className={`status-badge status-${orderable ? cut.status : "sold_out"}`}>
                {statusLabel(cut.status)}
              </span>
              <div className="cut-actions">
                <input
                  type="number"
                  min="1"
                  max={MAX_CUT_LB}
                  step="1"
                  inputMode="numeric"
                  disabled={!orderable}
                  value={drafts[cut.id] ?? ""}
                  placeholder="lb"
                  onChange={(event) => {
                    const value = event.target.value;
                    setDrafts((current) => ({ ...current, [cut.id]: value }));
                    setErrors((current) => ({ ...current, [cut.id]: "" }));
                  }}
                  aria-label={`${cut.name} pounds`}
                />
                <button
                  type="button"
                  className="btn"
                  disabled={!orderable}
                  onClick={() => addCut(cut)}
                >
                  {orderable ? "Add to order" : "Sold out"}
                </button>
              </div>
              {errors[cut.id] ? (
                <p className="cut-feedback cut-error" role="alert">
                  {errors[cut.id]}
                </p>
              ) : null}
              {added[cut.id] ? (
                <p className="cut-feedback" role="status">
                  {added[cut.id]}
                </p>
              ) : null}
            </div>
          );
        })}
      </div>
      <p className="cut-weight-note">Sold by the pound. Final weight may vary slightly.</p>
    </section>
  );
}
