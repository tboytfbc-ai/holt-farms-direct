export function Family() {
  return (
    <section id="our-family" className="scroll-mt-24 bg-white/60 px-4 py-16 sm:px-6">
      <div className="mx-auto grid max-w-6xl items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-forest">Our family</p>
          <h2 className="mt-2 text-3xl sm:text-4xl">Rooted in family.</h2>
          <p className="mt-4 text-muted">
            For Paul, Lindsay and the boys, this farm is about more than raising cattle. It’s a dream
            of building a family business that brings simple, delicious Missouri beef to the tables
            of families like yours. Holt Farms is family owned and operated in Laclede County near
            Richland, Missouri.
          </p>
          <p className="mt-4 text-muted">
            Our cattle are grass raised and grain finished, with no added growth-promoting hormones.
            When veterinary treatment is needed, appropriate medication withdrawal periods are
            observed before processing.
          </p>
          <p className="mt-6 font-semibold text-forest">
            Raised by Holt Farms. Sold and delivered by Holt Farms Direct.
          </p>
        </div>
        <div className="flex justify-center">
          <img
            src="/images/Holt-Farms-Butcher-Sticker-Transparent.png"
            alt="Holt Farms family raised beef seal"
            className="h-56 w-56 object-contain opacity-90 sm:h-64 sm:w-64"
          />
        </div>
      </div>
    </section>
  );
}
