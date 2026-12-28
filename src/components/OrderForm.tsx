import { useMemo, useState, type FormEvent } from "react";
import {
  CONTACT_EMAIL,
  CONTACT_PHONE,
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

function encodeForm(form: HTMLFormElement): string {
  return new URLSearchParams(new FormData(form) as unknown as Record<string, string>).toString();
}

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
  const beefPrice = selectedPackage
    ? handoff === "delivery"
      ? selectedPackage.delivered
      : selectedPackage.pickup
    : null;
  const freezerPrice = selectedPackage && freezerAddon ? selectedPackage.freezerPrice : 0;
  const combined = beefPrice !== null ? beefPrice + freezerPrice : null;

  const estimateNote = useMemo(() => {
    if (packageChoice === "availability") {
      return "We’ll email the cut list, weight, price and dates for any already-cut package before you decide.";
    }
    return "Requesting a package is free. Applicable tax is extra. We’ll confirm availability, exact freezer model, total, and handoff date before you pay.";
  }, [packageChoice]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setStatus("submitting");

    const body = encodeForm(form);
    const relayUrl = import.meta.env.VITE_EMAIL_RELAY_URL;

    try {
      const endpoints =
        window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1"
          ? ["/__forms.html", "/"]
          : ["/", "/__forms.html"];

      let submitted = false;
      for (const endpoint of endpoints) {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body,
        });
        if (response.ok) {
          submitted = true;
          break;
        }
      }

      if (!submitted) {
        throw new Error("Form submission failed");
      }

      if (relayUrl) {
        const payload = Object.fromEntries(new FormData(form).entries());
        await fetch(relayUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
      }

      setStatus("success");
      form.reset();
    } catch {
      setStatus("error");
    }
  }

  if (status === "success") {
    return (
      <section id="order" className="scroll-mt-24 px-4 py-16 sm:px-6">
        <div className="mx-auto max-w-3xl rounded-[1.6rem] border border-stone bg-white p-8 text-center">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-forest">Request received</p>
          <h2 className="mt-2 text-3xl">Thank you. We’ll be in touch.</h2>
          <p className="mt-4 text-muted">
            Requesting a package is free. We’ll confirm availability, exact freezer model if you
            asked for one, total, and handoff date before you pay.
          </p>
          <p className="mt-4 text-sm text-muted">
            Questions?{" "}
            <a className="font-semibold text-forest" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>{" "}
            · {CONTACT_PHONE}
          </p>
        </div>
      </section>
    );
  }

  return (
    <section id="order" className="scroll-mt-24 px-4 py-16 sm:px-6">
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[1.15fr_0.85fr]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-forest">Request a package</p>
          <h2 className="mt-2 text-3xl sm:text-4xl">Tell us what fits your family.</h2>
          <p className="mt-3 text-muted">
            Requesting a package is free. We’ll confirm availability, total, and handoff before any
            payment.
          </p>

          <form
            name="holt-farms-inquiry"
            method="POST"
            data-netlify="true"
            netlify-honeypot="bot-field"
            className="mt-8 space-y-4 rounded-[1.6rem] border border-stone bg-white p-5 sm:p-6"
            onSubmit={handleSubmit}
          >
            <input type="hidden" name="form-name" value="holt-farms-inquiry" />
            <input type="hidden" name="subject" value="Holt Farms package request from %{formName}" />
            <input type="hidden" name="estimated-beef" value={beefPrice !== null ? formatMoney(beefPrice) : ""} />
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
            <p className="hidden">
              <label>
                Don’t fill this out: <input name="bot-field" />
              </label>
            </p>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block text-sm font-semibold">
                Full Name
                <input
                  required
                  name="name"
                  type="text"
                  autoComplete="name"
                  className="mt-1.5 w-full rounded-xl border border-stone bg-cream px-3 py-2.5 font-normal"
                />
              </label>
              <label className="block text-sm font-semibold">
                Email
                <input
                  required
                  name="email"
                  type="email"
                  autoComplete="email"
                  className="mt-1.5 w-full rounded-xl border border-stone bg-cream px-3 py-2.5 font-normal"
                />
              </label>
              <label className="block text-sm font-semibold">
                Phone
                <input
                  required
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  className="mt-1.5 w-full rounded-xl border border-stone bg-cream px-3 py-2.5 font-normal"
                />
              </label>
              <label className="block text-sm font-semibold">
                ZIP Code
                <input
                  required
                  name="zip"
                  type="text"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  pattern="[0-9]{5}"
                  className="mt-1.5 w-full rounded-xl border border-stone bg-cream px-3 py-2.5 font-normal"
                />
              </label>
            </div>

            <label className="block text-sm font-semibold">
              Package Size
              <select
                required
                name="package"
                value={formValueFromPackage(packageChoice)}
                onChange={(event) => onPackageChoiceChange(packageFromFormValue(event.target.value))}
                className="mt-1.5 w-full rounded-xl border border-stone bg-cream px-3 py-2.5 font-normal"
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

            <fieldset>
              <legend className="text-sm font-semibold">Handoff</legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                <label className="flex items-center gap-2 rounded-xl border border-stone bg-cream px-3 py-2.5 text-sm">
                  <input
                    type="radio"
                    name="handoff"
                    value="Scheduled Delivery"
                    checked={handoff === "delivery"}
                    onChange={() => onHandoffChange("delivery")}
                  />
                  Scheduled Delivery
                </label>
                <label className="flex items-center gap-2 rounded-xl border border-stone bg-cream px-3 py-2.5 text-sm">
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

            <label className="flex items-start gap-3 rounded-xl border border-stone bg-cream px-3 py-3 text-sm">
              <input
                type="checkbox"
                name="freezer-addon"
                value="yes"
                checked={freezerAddon}
                disabled={packageChoice === "availability"}
                onChange={(event) => onFreezerAddonChange(event.target.checked)}
                className="mt-1"
              />
              <span>
                Add a brand-new deep freezer sized for my order — we’ll confirm availability and
                exact model before delivery
              </span>
            </label>

            <label className="block text-sm font-semibold">
              Notes
              <textarea
                name="notes"
                rows={4}
                className="mt-1.5 w-full rounded-xl border border-stone bg-cream px-3 py-2.5 font-normal"
              />
            </label>

            {status === "error" ? (
              <p className="text-sm text-red-800" role="alert">
                We couldn’t send your request just now. Please email {CONTACT_EMAIL} or call{" "}
                {CONTACT_PHONE}.
              </p>
            ) : null}

            <button
              type="submit"
              disabled={status === "submitting"}
              className="w-full rounded-full bg-forest px-5 py-3 text-sm font-semibold text-white transition hover:bg-forest-dark disabled:opacity-70"
            >
              {status === "submitting" ? "Sending…" : "Send package request"}
            </button>
          </form>
        </div>

        <aside className="h-fit rounded-[1.6rem] border border-stone bg-white p-6 lg:sticky lg:top-24">
          <h3 className="text-2xl">Estimated Order Summary</h3>
          <dl className="mt-5 space-y-3 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Package</dt>
              <dd className="font-semibold" data-summary-package>
                {packageChoice === "availability"
                  ? "Already-Cut Availability List"
                  : selectedPackage
                    ? `${selectedPackage.name} · ${selectedPackage.weightLabel}`
                    : "Select a package"}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Handoff</dt>
              <dd className="font-semibold">
                {handoff === "delivery" ? "Scheduled Delivery" : "Pickup near Richland, MO"}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Beef package</dt>
              <dd className="font-semibold" data-summary-beef>
                {beefPrice !== null ? formatMoney(beefPrice) : "—"}
              </dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted">Deep freezer add-on</dt>
              <dd className="font-semibold" data-summary-freezer>
                {selectedPackage && freezerAddon ? `+${formatMoney(selectedPackage.freezerPrice)}` : "—"}
              </dd>
            </div>
            <div className="flex justify-between gap-4 border-t border-stone pt-3 text-base">
              <dt className="font-semibold">Estimated subtotal</dt>
              <dd className="font-semibold text-forest" data-summary-total>
                {combined !== null ? formatMoney(combined) : "—"}
              </dd>
            </div>
          </dl>
          <p className="mt-5 text-sm text-muted">{estimateNote}</p>
        </aside>
      </div>
    </section>
  );
}
