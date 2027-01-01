import { useEffect, useMemo, useState, type FormEvent } from "react";
import { DEFAULT_CATALOG, isOrderable, type CatalogCut } from "../../shared/catalog";
import {
  boxCents,
  boxWeight,
  centsToDollars,
  changeCut,
  commitmentCents,
  earlyCancelRepayCents,
  formatCutoffDate,
  formatLb,
  isPackageCut,
  isPremiumCut,
  lineCents,
  meetsMinimum,
  minimumMessage,
  monthlySavingsCents,
  nextCutoffDate,
  packageLb,
  premiumWeight,
  SUBSCRIPTION_TEMPLATES,
  togglePackage,
  type BoxQuantities,
  type PlanId,
} from "../../shared/subscription";
import { fetchCatalog } from "../catalogClient";
import { Footer } from "../components/Footer";
import { Header } from "../components/Header";
import { ShopSwitch } from "../components/ShopSwitch";
import { formatMoney } from "../money";

function money(cents: number): string {
  return formatMoney(centsToDollars(cents));
}

export function SubscribePage() {
  const [cuts, setCuts] = useState<CatalogCut[]>(DEFAULT_CATALOG.cuts);
  const [quantities, setQuantities] = useState<BoxQuantities>({});
  const [plan, setPlan] = useState<PlanId>("monthly");
  const [templateId, setTemplateId] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [errorCutId, setErrorCutId] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [notes, setNotes] = useState("");
  const [botField, setBotField] = useState("");
  const [joined, setJoined] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    void fetchCatalog().then((catalog) => setCuts(catalog.cuts));
  }, []);

  const monthlyCents = boxCents(cuts, quantities);
  const weight = boxWeight(quantities);
  const commitCents = commitmentCents(monthlyCents);
  const savingsCents = monthlySavingsCents(monthlyCents);
  const dueCents = plan === "commitment" ? commitCents : monthlyCents;
  const minMessage = minimumMessage(weight, monthlyCents);
  const canJoin = meetsMinimum(weight, monthlyCents) && weight > 0;
  const cutoff = formatCutoffDate(nextCutoffDate());
  const premiumLb = premiumWeight(quantities);

  const lines = useMemo(
    () =>
      cuts
        .filter((cut) => (quantities[cut.id] ?? 0) > 0)
        .map((cut) => ({
          cut,
          lb: quantities[cut.id] ?? 0,
          cents: lineCents(cut.pricePerLb, quantities[cut.id] ?? 0),
        })),
    [cuts, quantities],
  );

  function loadTemplate(id: string) {
    const template = SUBSCRIPTION_TEMPLATES.find((item) => item.id === id);
    if (!template) return;
    setTemplateId(id);
    setQuantities({ ...template.cuts });
    setError("");
    setErrorCutId("");
    setJoined(false);
    setSubmitError("");
  }

  function bump(cutId: string, delta: number) {
    const result = changeCut(cuts, quantities, cutId, delta);
    setQuantities(result.quantities);
    setError(result.error ?? "");
    setErrorCutId(result.error ? cutId : "");
    setTemplateId(null);
    setJoined(false);
  }

  function toggle(cutId: string) {
    const result = togglePackage(cuts, quantities, cutId);
    setQuantities(result.quantities);
    setError(result.error ?? "");
    setErrorCutId(result.error ? cutId : "");
    setTemplateId(null);
    setJoined(false);
  }

  async function joinWaitlist(event: FormEvent) {
    event.preventDefault();
    if (!canJoin || submitting) return;
    setSubmitting(true);
    setSubmitError("");
    try {
      const response = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          phone,
          notes,
          plan,
          botField,
          cuts: Object.entries(quantities)
            .filter(([, lb]) => lb > 0)
            .map(([id, lb]) => ({ id, lb })),
        }),
      });
      const data = (await response.json()) as { error?: string; message?: string };
      if (!response.ok) throw new Error(data.error || "The waitlist request could not be sent.");
      setJoined(true);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "The waitlist request could not be sent.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <Header />
      <main className="subscribe-page">
        <div className="preview-banner" role="status">
          Preview: subscriptions are coming soon. Online billing isn't connected yet, so no cards will be charged.
        </div>
        <ShopSwitch current="subscribe" />

        <section className="section subscribe-hero">
          <div className="section-head">
            <span className="eyebrow">Monthly Box</span>
            <h1>Build a monthly beef box.</h1>
            <p>
              Start from a template or pick cuts by the pound. Prices come from the current cut list, so they stay
              in sync with the shop.
            </p>
          </div>
        </section>

        <section className="section subscribe-templates">
          <div className="section-head">
            <span className="eyebrow">Starter templates</span>
            <h2>Load a box, then edit it.</h2>
          </div>
          <div className="share-grid subscribe-template-grid">
            {SUBSCRIPTION_TEMPLATES.map((template) => {
              const cents = boxCents(cuts, template.cuts);
              return (
                <article key={template.id} className={`share-card${templateId === template.id ? " selected" : ""}`}>
                  <div className="share-header">
                    <h3>{template.name}</h3>
                    <div>{template.weightLabel}</div>
                  </div>
                  <div className="share-body">
                    <p>{template.blurb}</p>
                    <ul className="contents-list">
                      {Object.entries(template.cuts).map(([cutId, lb]) => {
                        const cut = cuts.find((item) => item.id === cutId);
                        return (
                          <li key={cutId}>
                            {formatLb(lb)} {cut?.name.toLowerCase() ?? cutId}
                          </li>
                        );
                      })}
                    </ul>
                    <div className="quote">
                      <strong>{money(cents)}</strong>
                      <span>/ month</span>
                    </div>
                    <p className="fine">12-month plan: {money(commitmentCents(cents))} / month</p>
                    <button type="button" className="btn full" onClick={() => loadTemplate(template.id)}>
                      {templateId === template.id ? "Template loaded" : "Load template"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        <section className="section subscribe-builder">
          <div className="subscribe-layout">
            <div>
              <div className="section-head left">
                <span className="eyebrow">Custom box</span>
                <h2>Pick your cuts.</h2>
                <p>
                  Use + and − in 1 lb steps. Brisket and flank are one package each, because those cuts are limited
                  per animal.
                </p>
              </div>
              <p className="fine cap-note">
                Premium steaks (ribeye, New York strip, filet mignon) combined max 3 lb. Brisket max 1 package
                (~2.5 lb). Flank max 1 package (~1.5 lb). Limited per animal.
              </p>
              <div className="cuts-list subscribe-cuts">
                {cuts.map((cut) => {
                  const lb = quantities[cut.id] ?? 0;
                  const orderable = isOrderable(cut.status);
                  const packaged = isPackageCut(cut.id);
                  const premiumBlocked = isPremiumCut(cut.id) && premiumLb >= 3;
                  return (
                    <div key={cut.id} className="cut-card subscribe-cut">
                      <span>
                        <strong>{cut.name}</strong>
                        <em>{formatMoney(cut.pricePerLb)} per lb</em>
                        {lb > 0 ? (
                          <em className="cut-in-order">
                            {formatLb(lb)} · {money(lineCents(cut.pricePerLb, lb))}
                          </em>
                        ) : null}
                      </span>
                      {packaged ? (
                        <button
                          type="button"
                          className={lb > 0 ? "btn" : "btn outline"}
                          disabled={!orderable}
                          onClick={() => toggle(cut.id)}
                        >
                          {lb > 0 ? "Remove package" : `Add 1 package (~${packageLb(cut.id)} lb)`}
                        </button>
                      ) : (
                        <div className="stepper">
                          <button
                            type="button"
                            className="btn outline"
                            disabled={!orderable || lb <= 0}
                            onClick={() => bump(cut.id, -1)}
                            aria-label={`Remove 1 lb ${cut.name}`}
                          >
                            −
                          </button>
                          <span aria-live="polite">{formatLb(lb)}</span>
                          <button
                            type="button"
                            className="btn"
                            disabled={!orderable || premiumBlocked}
                            onClick={() => bump(cut.id, 1)}
                            aria-label={`Add 1 lb ${cut.name}`}
                          >
                            +
                          </button>
                        </div>
                      )}
                      {error && errorCutId === cut.id ? (
                        <p className="cut-feedback cut-error" role="alert">
                          {error}
                        </p>
                      ) : premiumBlocked ? (
                        <p className="cut-feedback" role="status">
                          Premium steaks are at the 3 lb monthly limit.
                        </p>
                      ) : null}
                    </div>
                  );
                })}
              </div>
            </div>

            <aside id="waitlist" className="subscribe-summary share-card">
              <div className="share-header">
                <h3>Monthly summary</h3>
                <div>{formatLb(weight)} selected</div>
              </div>
              <div className="share-body">
                {lines.length === 0 ? <p>Add cuts to see your monthly total.</p> : null}
                <ul className="summary-lines">
                  {lines.map((line) => (
                    <li key={line.cut.id}>
                      <span>
                        {formatLb(line.lb)} {line.cut.name}
                      </span>
                      <strong>{money(line.cents)}</strong>
                    </li>
                  ))}
                </ul>
                <p className="fine">Premium steaks: {formatLb(premiumLb)} of 3 lb</p>
                <div className="switch plan-switch" role="group" aria-label="Subscription plan">
                  <button type="button" aria-pressed={plan === "monthly"} onClick={() => setPlan("monthly")}>
                    Month-to-month
                  </button>
                  <button type="button" aria-pressed={plan === "commitment"} onClick={() => setPlan("commitment")}>
                    12-month
                  </button>
                </div>
                <div className="plan-prices">
                  <p>
                    Month-to-month: <strong>{money(monthlyCents)}</strong>
                  </p>
                  <p>
                    12-month: <strong>{money(commitCents)}</strong>
                  </p>
                  <p>
                    Monthly savings: <strong>{money(savingsCents)}</strong>
                  </p>
                </div>
                {plan === "commitment" ? (
                  <div className="terms">
                    <p>
                      Change cuts monthly, but not below your starting box size. Up to 2 skipped months a year,
                      and each skip extends the term. Cancel early and repay the discount received so far. After 5
                      months that is 5 × monthly savings, currently {money(earlyCancelRepayCents(monthlyCents, 5))}.
                      The plan renews at the discount unless you switch to month-to-month.
                    </p>
                  </div>
                ) : (
                  <p className="fine">Month-to-month stays at the regular cut-list price.</p>
                )}
                {minMessage ? (
                  <p className="cut-feedback" role="status">
                    {minMessage}
                  </p>
                ) : (
                  <p className="fine">This box meets the 10 lb or $100 minimum.</p>
                )}
                <p className="quote">
                  <strong>{money(dueCents)}</strong>
                  <span>/ month</span>
                </p>
                {joined ? (
                  <p className="cut-feedback" role="status">
                    You're on the list — we'll reach out before the first box
                  </p>
                ) : (
                  <form onSubmit={(event) => void joinWaitlist(event)}>
                    <p className="bot-field">
                      <label>
                        Don't fill this out:{" "}
                        <input
                          name="bot-field"
                          value={botField}
                          onChange={(event) => setBotField(event.target.value)}
                          tabIndex={-1}
                          autoComplete="off"
                        />
                      </label>
                    </p>
                    <label className="subscribe-email">
                      Name
                      <input
                        type="text"
                        value={name}
                        onChange={(event) => setName(event.target.value)}
                        autoComplete="name"
                        required
                      />
                    </label>
                    <label className="subscribe-email">
                      Email
                      <input
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        autoComplete="email"
                        required
                      />
                    </label>
                    <label className="subscribe-email">
                      Phone (optional)
                      <input
                        type="tel"
                        value={phone}
                        onChange={(event) => setPhone(event.target.value)}
                        autoComplete="tel"
                      />
                    </label>
                    <label className="subscribe-email">
                      Note
                      <textarea
                        value={notes}
                        onChange={(event) => setNotes(event.target.value)}
                        rows={3}
                      />
                    </label>
                    {submitError ? (
                      <p className="cut-feedback cut-error" role="alert">
                        {submitError}
                      </p>
                    ) : null}
                    <button type="submit" className="btn full" disabled={!canJoin || submitting}>
                      {submitting ? "Sending…" : "Join the waitlist"}
                    </button>
                  </form>
                )}
              </div>
            </aside>
          </div>
        </section>

        <section className="section how">
          <div className="section-head">
            <span className="eyebrow">How it works</span>
            <h2>A monthly box, farm pickup.</h2>
          </div>
          <div className="steps subscribe-steps">
            <article className="step">
              <h3>Build your box</h3>
              <p>Choose a template or pick cuts. The monthly total updates as you go.</p>
            </article>
            <article className="step">
              <h3>Edits lock on the 15th</h3>
              <p>Edits and skips lock on the 15th each month. Next cutoff: {cutoff}.</p>
            </article>
            <article className="step">
              <h3>Pickup day</h3>
              <p>The box is processed and ready on monthly farm pickup day. Free farm pickup.</p>
            </article>
            <article className="step">
              <h3>Billed on the 15th</h3>
              <p>
                Once billing is live, the box is billed on the 15th. Weight differences settle as a credit or
                charge on next month's bill. Delivery options for subscribers are coming soon.
              </p>
            </article>
          </div>
        </section>

        <section className="section">
          <div className="section-head">
            <span className="eyebrow">Manage my box</span>
            <h2>Available once subscriptions start.</h2>
            <p>Skip, pause, and change-box controls will open after billing is connected. Next cutoff: {cutoff}.</p>
          </div>
        </section>
      </main>
      <Footer />
      <div className="order-bar subscribe-bar">
        <div>
          <strong>
            {formatLb(weight)} · {money(dueCents)} / month
          </strong>
          <span>{canJoin ? "Ready to join the waitlist" : "Need 10 lb or $100"}</span>
        </div>
        <button
          type="button"
          className="btn light"
          disabled={!canJoin}
          onClick={() => document.getElementById("waitlist")?.scrollIntoView({ behavior: "smooth" })}
        >
          Review box
        </button>
      </div>
    </>
  );
}
