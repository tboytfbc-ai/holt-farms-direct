import { useState } from "react";
import {
  CUT_PRICES,
  PACKAGES,
  formatMoney,
  type Handoff,
  type PackageId,
} from "../data";

type PackagesProps = {
  handoff: Handoff;
  onHandoffChange: (handoff: Handoff) => void;
  onSelectPackage: (id: PackageId) => void;
  onJoinAvailability: () => void;
};

export function Packages({
  handoff,
  onHandoffChange,
  onSelectPackage,
  onJoinAvailability,
}: PackagesProps) {
  const [cutsOpen, setCutsOpen] = useState(false);

  return (
    <section id="packages" className="scroll-mt-24 px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-forest">Beef packages</p>
          <h2 className="mt-2 text-3xl sm:text-4xl">Start with a quarter.</h2>
          <p className="mt-4 text-muted">
            Each quarter includes 130 lb of beef. A half doubles the pounds in each category, a
            three-quarter triples them and a whole includes four quarters. Assorted boneless steaks,
            such as ribeye, New York strip, filet and sirloin, come in a mix of thicknesses, plus
            ground beef in vacuum-sealed 1 lb packs.
          </p>
        </div>

        <div
          className="mt-8 inline-flex rounded-full border border-stone bg-white p-1"
          role="tablist"
          aria-label="Delivery or pickup pricing"
        >
          <button
            type="button"
            role="tab"
            aria-selected={handoff === "delivery"}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              handoff === "delivery" ? "bg-forest text-white" : "text-ink hover:bg-cream"
            }`}
            onClick={() => onHandoffChange("delivery")}
          >
            Delivery Included
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={handoff === "pickup"}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
              handoff === "pickup" ? "bg-forest text-white" : "text-ink hover:bg-cream"
            }`}
            onClick={() => onHandoffChange("pickup")}
          >
            Pickup (Save $125–$500)
          </button>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {PACKAGES.map((pkg) => {
            const price = handoff === "delivery" ? pkg.delivered : pkg.pickup;
            return (
              <article
                key={pkg.id}
                className="flex flex-col rounded-[1.4rem] border border-stone bg-white p-5 shadow-[0_10px_30px_rgba(31,36,30,0.04)]"
              >
                <h3 className="text-2xl">{pkg.name}</h3>
                <p className="mt-1 text-sm text-muted">
                  {pkg.weightLabel} · {pkg.quartersLabel}
                </p>
                <p className="price-swap mt-4 text-3xl font-semibold text-forest" data-package-price={pkg.id}>
                  {formatMoney(price)}
                </p>
                <p className="mt-1 text-sm text-muted">
                  {handoff === "delivery"
                    ? "delivered"
                    : `pickup · save ${formatMoney(pkg.savings)}`}
                </p>
                <dl className="mt-5 space-y-2 text-sm">
                  <div className="flex justify-between gap-3 border-b border-stone/80 pb-2">
                    <dt>Ground beef</dt>
                    <dd className="font-semibold">{pkg.ground}</dd>
                  </div>
                  <div className="flex justify-between gap-3 border-b border-stone/80 pb-2">
                    <dt>Assorted steaks</dt>
                    <dd className="font-semibold">{pkg.steaks}</dd>
                  </div>
                  <div className="flex justify-between gap-3 border-b border-stone/80 pb-2">
                    <dt>Roasts</dt>
                    <dd className="font-semibold">{pkg.roasts}</dd>
                  </div>
                  <div className="flex justify-between gap-3 border-b border-stone/80 pb-2">
                    <dt>Stew beef</dt>
                    <dd className="font-semibold">{pkg.stew}</dd>
                  </div>
                </dl>
                <p className="mt-4 text-sm text-muted">{pkg.duration}</p>
                <p className="text-sm text-muted">{pkg.freezerSpace} freezer space</p>
                <button
                  type="button"
                  onClick={() => onSelectPackage(pkg.id)}
                  className="mt-5 rounded-full bg-forest px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-forest-dark"
                >
                  Select Package
                </button>
              </article>
            );
          })}
        </div>

        <p className="mt-6 max-w-3xl text-sm text-muted">
          Holt Farms Direct sells complete packages. Processing and packaging are included. Delivery
          prices cover scheduled stops on approved routes. Save $125 per quarter with pickup in
          Laclede County near Richland, Missouri. Applicable tax is extra.
        </p>

        <div className="mt-8 rounded-[1.4rem] border border-stone bg-white">
          <button
            type="button"
            className="flex w-full items-center justify-between px-5 py-4 text-left font-semibold"
            aria-expanded={cutsOpen}
            onClick={() => setCutsOpen((value) => !value)}
          >
            See prices by cut
            <span aria-hidden="true">{cutsOpen ? "–" : "+"}</span>
          </button>
          {cutsOpen ? (
            <div className="border-t border-stone px-5 py-5">
              <p className="text-sm text-muted">
                These per-pound values help you compare cuts. Your package price stays fixed even
                when the boneless steak assortment varies. We’ll confirm your cut list before you
                commit.
              </p>
              <div className="mt-4 overflow-x-auto">
                <table className="w-full min-w-[280px] text-left text-sm">
                  <thead>
                    <tr className="border-b border-stone text-muted">
                      <th className="py-2 font-semibold">Cut</th>
                      <th className="py-2 font-semibold">Reference price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {CUT_PRICES.map((row) => (
                      <tr key={row.cut} className="border-b border-stone/70">
                        <td className="py-2">{row.cut}</td>
                        <td className="py-2 font-semibold">{row.price}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="mt-4 text-sm text-muted">
                We sell by the package. Everyday steaks include sirloin, flank and flat iron. Brisket
                and short ribs are listed for reference and are included only when confirmed.
              </p>
            </div>
          ) : null}
        </div>

        <aside className="mt-8 rounded-[1.4rem] border border-stone bg-white p-6 sm:flex sm:items-center sm:justify-between sm:gap-6">
          <div>
            <h3 className="text-2xl">Open to a package that’s already cut?</h3>
            <p className="mt-2 max-w-2xl text-muted">
              We process a whole animal at a time. If another family orders a half, we may have a
              half available. Get the cut list, weight, price and dates by email before you decide.
            </p>
          </div>
          <button
            type="button"
            onClick={onJoinAvailability}
            className="mt-4 shrink-0 rounded-full border border-forest px-5 py-3 text-sm font-semibold text-forest transition hover:bg-forest hover:text-white sm:mt-0"
          >
            Join the availability list
          </button>
        </aside>
      </div>
    </section>
  );
}
