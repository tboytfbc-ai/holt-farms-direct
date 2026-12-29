import { useMemo, useState, type FormEvent } from "react";
import { isOrderable, type CatalogCut, type CatalogProduct } from "../../shared/catalog";
import { CUT_LIMIT_MESSAGE, MAX_BOX_QTY, MAX_CUT_LB, quoteOrder, type OrderQuote } from "../../shared/pricing";
import type { PublicCatalog } from "../catalogClient";
import { CONTACT_EMAIL, CONTACT_PHONE, type Handoff } from "../data";
import { formatMoney } from "../money";

type OrderFormProps = {
  catalog: PublicCatalog;
  quantities: Record<string, number>;
  cutPounds: Record<string, number>;
  handoff: Handoff;
  freezerAddon: boolean;
  onQuantityChange: (id: string, qty: number) => void;
  onCutChange: (id: string, lb: number) => void;
  onRemoveCut: (id: string) => void;
  onHandoffChange: (handoff: Handoff) => void;
  onFreezerAddonChange: (value: boolean) => void;
};

type SubmitState = "idle" | "submitting" | "success" | "error";

export function OrderForm({
  catalog,
  quantities,
  cutPounds,
  handoff,
  freezerAddon,
  onQuantityChange,
  onCutChange,
  onRemoveCut,
  onHandoffChange,
  onFreezerAddonChange,
}: OrderFormProps) {
  const [status, setStatus] = useState<SubmitState>("idle");
  const [error, setError] = useState("");
  const [confirmation, setConfirmation] = useState("");

  const cart = useMemo(
    () => ({
      products: Object.entries(quantities)
        .filter(([, qty]) => qty > 0)
        .map(([id, qty]) => ({ id, qty })),
      cuts: Object.entries(cutPounds)
        .filter(([, lb]) => lb > 0)
        .map(([id, lb]) => ({ id, lb })),
      handoff,
      freezer: freezerAddon,
    }),
    [quantities, cutPounds, handoff, freezerAddon],
  );

  let quote: OrderQuote | null = null;
  let quoteError = "";
  try {
    if (cart.products.length || cart.cuts.length) quote = quoteOrder(catalog, cart);
  } catch (err) {
    quoteError = err instanceof Error ? err.message : "Check the items in your order.";
  }

  const hasShare = catalog.products.some(
    (product) => product.kind === "share" && (quantities[product.id] ?? 0) > 0,
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    if (String(formData.get("bot-field") ?? "") !== "") {
      setStatus("success");
      return;
    }
    if (!quote) {
      setError(quoteError || "Add at least one box, share, or cut.");
      setStatus("error");
      return;
    }

    setStatus("submitting");
    setError("");
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.get("name"),
          email: formData.get("email"),
          phone: formData.get("phone"),
          zip: formData.get("zip"),
          notes: formData.get("notes"),
          handoff,
          freezer: freezerAddon,
          products: cart.products,
          cuts: cart.cuts,
          botField: formData.get("bot-field"),
        }),
      });
      const data = (await response.json()) as {
        error?: string;
        mode?: string;
        checkoutUrl?: string;
        message?: string;
      };
      if (!response.ok) throw new Error(data.error || "The order could not be sent.");
      if (data.mode === "checkout" && data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }
      setConfirmation(
        data.message ||
          "We’ll confirm availability, total, and handoff before any payment.",
      );
      setStatus("success");
    } catch (err) {
      setError(err instanceof Error ? err.message : "The order could not be sent.");
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <section id="order" className="thanks-wrap">
        <div className="thanks-card">
          <p className="eyebrow">Request received</p>
          <h2>Thank you. We’ll be in touch.</h2>
          <p>{confirmation || "We’ll confirm availability, total, and handoff before any payment."}</p>
          <p>
            Questions? <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> · {CONTACT_PHONE}
          </p>
        </div>
      </section>
    );
  }

  return (
    <section id="order" className="reserve-section">
      <div className="reserve-copy">
        <span className="eyebrow gold">Your order</span>
        <h2>Tell us what fits your family.</h2>
        <p>
          {catalog.paymentsEnabled
            ? "Boxes and cuts are paid in full at checkout. Shares take a deposit. We’ll confirm availability, total, and handoff before the balance is due."
            : "We’ll contact you to arrange payment. We’ll confirm availability, total, and handoff before any payment."}
        </p>
      </div>

      <div className="reserve-stack">
        <form className="reservation-form" onSubmit={handleSubmit}>
          <p className="bot-field">
            <label>
              Don’t fill this out: <input name="bot-field" />
            </label>
          </p>
          <div className="form-row">
            <label>
              Full Name
              <input required name="name" type="text" autoComplete="name" />
            </label>
            <label>
              Email
              <input required name="email" type="email" autoComplete="email" />
            </label>
            <label>
              Phone
              <input required name="phone" type="tel" autoComplete="tel" />
            </label>
            <label>
              ZIP Code
              <input required name="zip" type="text" inputMode="numeric" autoComplete="postal-code" pattern="[0-9]{5}" />
            </label>
          </div>

          <div className="cart-lines">
            <h3>Boxes and shares</h3>
            {catalog.products.map((product: CatalogProduct) => (
              <label key={product.id} className="cart-line">
                <span>
                  {product.name} · {product.weightLabel}
                  {!isOrderable(product.status, product.inventory) ? " · Sold out" : ""}
                </span>
                <input
                  type="number"
                  min="0"
                  max={product.kind === "box" ? MAX_BOX_QTY : undefined}
                  step="1"
                  disabled={!isOrderable(product.status, product.inventory)}
                  value={quantities[product.id] ?? 0}
                  onChange={(event) => onQuantityChange(product.id, Number(event.target.value))}
                />
              </label>
            ))}
            <h3>Cuts by the pound</h3>
            {catalog.cuts
              .filter((cut: CatalogCut) => (cutPounds[cut.id] ?? 0) > 0)
              .map((cut: CatalogCut) => (
                <div key={cut.id} className="cart-line cut-order-line">
                  <span>
                    {cut.name}
                    {!isOrderable(cut.status) ? " · Sold out" : ""}
                  </span>
                  <input
                    type="number"
                    min="1"
                    max={MAX_CUT_LB}
                    step="1"
                    inputMode="numeric"
                    disabled={!isOrderable(cut.status)}
                    value={cutPounds[cut.id] ?? 1}
                    onChange={(event) => {
                      const lb = Number(event.target.value);
                      if (!Number.isInteger(lb) || lb < 1) return;
                      onCutChange(cut.id, Math.min(MAX_CUT_LB, lb));
                    }}
                    aria-label={`${cut.name} pounds`}
                  />
                  <button type="button" className="btn outline" onClick={() => onRemoveCut(cut.id)}>
                    Remove
                  </button>
                </div>
              ))}
            {catalog.cuts.some((cut) => (cutPounds[cut.id] ?? 0) > 0) ? (
              <p className="cut-weight-note">Sold by the pound. Final weight may vary slightly.</p>
            ) : (
              <p className="fine">No cuts in this order yet.</p>
            )}
            {Object.values(cutPounds).some((lb) => lb > MAX_CUT_LB) ? (
              <p className="form-error" role="alert">
                {CUT_LIMIT_MESSAGE}
              </p>
            ) : null}
          </div>

          <fieldset className="handoff-choices">
            <legend>Handoff</legend>
            <div>
              <label>
                <input
                  type="radio"
                  name="handoff"
                  checked={handoff === "delivery"}
                  onChange={() => onHandoffChange("delivery")}
                />
                Delivery, flat {formatMoney(catalog.deliveryFee)} due at handoff
              </label>
              <label>
                <input
                  type="radio"
                  name="handoff"
                  checked={handoff === "pickup"}
                  onChange={() => onHandoffChange("pickup")}
                />
                Pickup near Richland, MO
              </label>
            </div>
          </fieldset>

          <label className="check">
            <input
              type="checkbox"
              checked={freezerAddon}
              disabled={!hasShare}
              onChange={(event) => onFreezerAddonChange(event.target.checked)}
            />
            <span>Add a matching freezer to my order</span>
          </label>

          <label>
            Notes
            <textarea name="notes" rows={4} />
          </label>

          {status === "error" || quoteError ? (
            <p className="form-error" role="alert">
              {error || quoteError}
            </p>
          ) : null}

          <button type="submit" className="btn full" disabled={status === "submitting"}>
            {status === "submitting"
              ? "Sending…"
              : catalog.paymentsEnabled
                ? "Continue to checkout"
                : "Send order request"}
          </button>
        </form>

        <aside className="order-summary">
          <h3>Estimated Order Summary</h3>
          {quote ? (
            <dl>
              {quote.lines.map((line) => (
                <div key={`${line.kind}-${line.id}`}>
                  <dt>
                    {line.name}
                    {line.kind === "cut" ? ` · ${line.qty} lb` : ` · ${line.qty}`}
                  </dt>
                  <dd>{formatMoney(line.lineTotal)}</dd>
                </div>
              ))}
              {quote.lines.some((line) => line.kind === "cut") ? (
                <div className="cut-total-row">
                  <dt>Cuts</dt>
                  <dd>
                    {formatMoney(
                      quote.lines
                        .filter((line) => line.kind === "cut")
                        .reduce((sum, line) => sum + line.lineTotal, 0),
                    )}
                  </dd>
                </div>
              ) : null}
              <div>
                <dt>Delivery</dt>
                <dd>{handoff === "delivery" ? `${formatMoney(quote.deliveryFee)} at handoff` : "Farm pickup"}</dd>
              </div>
              <div>
                <dt>Freezer</dt>
                <dd>
                  {quote.freezer
                    ? quote.freezerQuote
                      ? "Request a freezer quote"
                      : formatMoney(quote.freezerPrice ?? 0)
                    : "—"}
                </dd>
              </div>
              <div>
                <dt>Due at checkout</dt>
                <dd data-checkout-due>{formatMoney(quote.checkoutDue)}</dd>
              </div>
              <div className="total-row">
                <dt>Balance due at handoff</dt>
                <dd data-balance-due>{formatMoney(quote.balanceDue)}</dd>
              </div>
            </dl>
          ) : (
            <p>Add a box, share, or cut to see the estimate.</p>
          )}
          {quote?.lines.some((line) => line.kind === "cut") ? (
            <p className="cut-weight-note">Sold by the pound. Final weight may vary slightly.</p>
          ) : null}
          <p>
            Deposits reserve your share and are refundable until your processing date is scheduled.
            Cuts are sold by the pound; final weight can vary slightly and adjustments are settled at
            pickup.
          </p>
        </aside>
      </div>
    </section>
  );
}
