import { PACKAGES, formatMoney, type PackageId } from "../data";

type FreezerAddonProps = {
  onAddWithPackage: (id: PackageId) => void;
};

const HIGHLIGHTS = [
  "Delivered right alongside your beef.",
  "Brand-new, with the manufacturer warranty passed directly to you.",
  "No need to borrow a truck or haul it yourself.",
];

export function FreezerAddon({ onAddWithPackage }: FreezerAddonProps) {
  return (
    <section id="freezer-addon" className="scroll-mt-24 bg-white/60 px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-forest">
            Deep freezer add-on
          </p>
          <h2 className="mt-2 text-3xl sm:text-4xl">Need a Freezer? We’ll Bring One With Your Beef.</h2>
          <p className="mt-4 text-muted">
            If freezer space is the thing holding you back, we can bring a brand-new deep freezer
            with your Holt Farms beef. We’ll size it to your order and set it down right alongside
            the delivery.
          </p>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {PACKAGES.map((pkg) => (
            <article
              key={pkg.id}
              className="flex flex-col rounded-[1.4rem] border border-stone bg-white p-5"
            >
              <h3 className="text-2xl">
                {pkg.name}{" "}
                <span className="text-lg font-sans font-medium text-muted">({pkg.weightLabel})</span>
              </h3>
              <p className="mt-3 text-sm text-muted">{pkg.freezerSize} deep freezer</p>
              <p className="mt-2 text-3xl font-semibold text-forest">{formatMoney(pkg.freezerPrice)}</p>
              <button
                type="button"
                onClick={() => onAddWithPackage(pkg.id)}
                className="mt-5 rounded-full bg-forest px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-forest-dark"
              >
                Add With Package
              </button>
            </article>
          ))}
        </div>

        <ul className="mt-8 grid gap-3 md:grid-cols-3">
          {HIGHLIGHTS.map((item) => (
            <li key={item} className="rounded-2xl border border-stone bg-cream px-4 py-4 text-sm font-medium">
              {item}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
