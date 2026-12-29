import { useMemo, useState, type FormEvent } from "react";
import {
  CONTACT_EMAIL,
  CONTACT_PHONE,
  DELIVERY_FEE,
  PACKAGES,
  formatMoney,
  formValueFromPackage,
  getPackage,
  packageFromFormValue,
  type Handoff,
  type PackageChoice,
} from "../data";

type OrderFormProps = {
  packageChoice: PackageChoice | "";
  handoff: Handoff;
  freezerAddon: boolean;
  onPackageChoiceChange: (choice: PackageChoice | "") => void;
  onHandoffChange: (handoff: Handoff) => void;
  onFreezerAddonChange: (value: boolean) => void;
};

type SubmitState = "idle" | "submitting" | "success" | "error";

export function OrderForm({
  packageChoice,
  handoff,
  freezerAddon,
  onPackageChoiceChange,
  onHandoffChange,
  onFreezerAddonChange,
}: OrderFormProps) {
  const [status, setStatus] = useState<SubmitState>("idle");
  const selectedPackage = packageChoice && packageChoice !== "availability" ? getPackage(packageChoice) : null;
  const beefPrice = selectedPackage ? selectedPackage.price : null;
  const deliveryFee = selectedPackage && handoff === "delivery" ? DELIVERY_FEE : 0;
  const freezerPrice = selectedPackage && freezerAddon ? selectedPackage.freezerPrice : 0;
  const combined = beefPrice !== null ? beefPrice + deliveryFee + freezerPrice : null;

  const estimateNote = useMemo(() => {
    if (packageChoice === "availability") {
      return "We’ll email the cut list, weight, price and dates for any already-cut package before you decide.";
    }
    return "Requesting a package is free. Applicable tax is extra. We’ll confirm availability, exact freezer model, total, and handoff date before you pay.";
  }, [packageChoice]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const botField = String(formData.get("bot-field") ?? "");

    if (botField !== "") {
      setStatus("success");
      form.reset();
      return;
    }

    setStatus("submitting");

    const relayUrl =
      import.meta.env.VITE_EMAIL_RELAY_URL ||
      "https://script.google.com/macros/s/AKfycbzakW7d4cCia25nhYPIAPNmhFduf5LA15vm1-cJxwzT30aKthbzubWLvrMoZKiSIzzD/exec";
    const payload = Object.fromEntries(formData.entries());

    try {
      await fetch(relayUrl, {
        method: "POST",
        mode: "no-cors",
        headers: { "Content-Type": "text/plain;charset=utf-8" },
        body: JSON.stringify(payload),
      });
      setStatus("success");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <section id="order" className="thanks-wrap">
        <div className="thanks-card">
          <p className="eyebrow">Request received</p>
          <h2>Thank you. We’ll be in touch.</h2>
          <p>
            Requesting a package is free. We’ll confirm availability, exact freezer model if you
            asked for one, total, and handoff date before you pay.
          </p>
          <p>
            Questions?{" "}
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a> · {CONTACT_PHONE}
          </p>
        </div>
      </section>
    );
  }

  return (
    <section id="order" className="reserve-section">
      <div className="reserve-copy">
        <span className="eyebrow gold">Request a package</span>
        <h2>Tell us what fits your family.</h2>
        <p>
          Requesting a package is free. We’ll confirm availability, total, and handoff before any
          payment.
        </p>
      </div>

      <div className="reserve-stack">
        <form
          name="holt-farms-inquiry"
          method="POST"
          className="reservation-form"
          onSubmit={handleSubmit}
        >
          <input type="hidden" name="subject" value="Holt Farms package request from %{formName}" />
          <input type="hidden" name="estimated-beef" value={beefPrice !== null ? formatMoney(beefPrice) : ""} />
          <input
            type="hidden"
            name="estimated-delivery"
            value={deliveryFee ? formatMoney(deliveryFee) : ""}
          />
          <input
            type="hidden"
            name="estimated-freezer"
            value={freezerPrice ? formatMoney(freezerPrice) : ""}
          />
          <input
            type="hidden"
            name="estimated-subtotal"
            value={combined !== null ? formatMoney(combined) : ""}
          />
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
              <input
                required
                name="zip"
                type="text"
                inputMode="numeric"
                autoComplete="postal-code"
                pattern="[0-9]{5}"
              />
            </label>
          </div>

          <label>
            Package Size
            <select
              required
              name="package"
              value={formValueFromPackage(packageChoice)}
              onChange={(event) => onPackageChoiceChange(packageFromFormValue(event.target.value))}
            >
              <option value="">Choose a package</option>
              {PACKAGES.map((pkg) => (
                <option key={pkg.id} value={pkg.formValue}>
                  {pkg.formValue}
                </option>
              ))}
              <option value="Already-Cut Availability List">Already-Cut Availability List</option>
            </select>
          </label>

          <fieldset className="handoff-choices">
            <legend>Handoff</legend>
            <div>
              <label>
                <input
                  type="radio"
                  name="handoff"
                  value="Scheduled Delivery"
                  checked={handoff === "delivery"}
                  onChange={() => onHandoffChange("delivery")}
                />
                Scheduled Delivery
              </label>
              <label>
                <input
                  type="radio"
                  name="handoff"
                  value="Pickup near Richland, MO"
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
              name="freezer-addon"
              value="yes"
              checked={freezerAddon}
              disabled={packageChoice === "availability"}
              onChange={(event) => onFreezerAddonChange(event.target.checked)}
            />
            <span>
              Add a brand-new deep freezer sized for my order — we’ll confirm availability and exact
              model before delivery
            </span>
          </label>

          <label>
            Notes
            <textarea name="notes" rows={4} />
          </label>

          {status === "error" ? (
            <p className="form-error" role="alert">
              We couldn’t send your request just now. Please email {CONTACT_EMAIL} or call{" "}
              {CONTACT_PHONE}.
            </p>
          ) : null}

          <button type="submit" className="btn full" disabled={status === "submitting"}>
            {status === "submitting" ? "Sending…" : "Send package request"}
          </button>
        </form>

        <aside className="order-summary">
          <h3>Estimated Order Summary</h3>
          <dl>
            <div>
              <dt>Package</dt>
              <dd data-summary-package>
                {packageChoice === "availability"
                  ? "Already-Cut Availability List"
                  : selectedPackage
                    ? `${selectedPackage.name} · ${selectedPackage.weightLabel}`
                    : "Select a package"}
              </dd>
            </div>
            <div>
              <dt>Handoff</dt>
              <dd>{handoff === "delivery" ? "Scheduled Delivery" : "Pickup near Richland, MO"}</dd>
            </div>
            <div>
              <dt>Beef package</dt>
              <dd data-summary-beef>{beefPrice !== null ? formatMoney(beefPrice) : "—"}</dd>
            </div>
            <div>
              <dt>Delivery</dt>
              <dd data-summary-delivery>
                {selectedPackage
                  ? handoff === "delivery"
                    ? `+${formatMoney(DELIVERY_FEE)}`
                    : "Farm pickup"
                  : "—"}
              </dd>
            </div>
            <div>
              <dt>Deep freezer add-on</dt>
              <dd data-summary-freezer>
                {selectedPackage && freezerAddon ? `+${formatMoney(selectedPackage.freezerPrice)}` : "—"}
              </dd>
            </div>
            <div className="total-row">
              <dt>Estimated subtotal</dt>
              <dd data-summary-total>{combined !== null ? formatMoney(combined) : "—"}</dd>
            </div>
          </dl>
          <p>{estimateNote}</p>
        </aside>
      </div>
    </section>
  );
}
