type HeroProps = {
  onRequestPackage: () => void;
};

const PILLS = [
  "Grass raised, grain finished",
  "No added growth hormones",
  "Scheduled delivery included",
  "Save up to $500 with pickup",
];

export function Hero({ onRequestPackage }: HeroProps) {
  return (
    <section id="top" className="relative overflow-hidden">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:py-16">
        <div>
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-forest">
            Laclede County · Central Missouri
          </p>
          <h1 className="max-w-xl text-4xl leading-[1.08] text-ink sm:text-5xl lg:text-[3.4rem]">
            Missouri beef. From our pasture to your freezer.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted">
            Family owned and operated in Central Missouri. Our cattle are grass raised and grain
            finished for rich, delicious beef. Choose the package that fits your family.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={onRequestPackage}
              className="rounded-full bg-forest px-5 py-3 text-sm font-semibold text-white transition hover:bg-forest-dark"
            >
              Request a Package
            </button>
            <a
              href="#packages"
              className="rounded-full border border-stone bg-white px-5 py-3 text-sm font-semibold text-ink transition hover:border-forest"
            >
              See packages
            </a>
          </div>
          <ul className="mt-8 flex flex-wrap gap-2">
            {PILLS.map((pill) => (
              <li
                key={pill}
                className="rounded-full border border-stone bg-white px-3 py-1.5 text-sm font-medium text-ink"
              >
                {pill}
              </li>
            ))}
          </ul>
        </div>

        <div className="relative">
          <img
            src="/images/angus-pasture.webp"
            alt="Black Angus cattle grazing in a Missouri pasture at sunset"
            className="h-[280px] w-full rounded-[1.75rem] object-cover shadow-[0_24px_60px_rgba(31,36,30,0.16)] sm:h-[380px] lg:h-[480px]"
          />
        </div>
      </div>
    </section>
  );
}
