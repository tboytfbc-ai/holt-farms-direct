export function Delivery() {
  return (
    <section id="delivery" className="scroll-mt-24 px-4 py-16 sm:px-6">
      <div className="mx-auto grid max-w-6xl gap-5 lg:grid-cols-2">
        <article className="rounded-[1.4rem] border border-stone bg-white p-6 sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-forest">Delivery</p>
          <h2 className="mt-2 text-3xl">We’ll bring it to you.</h2>
          <p className="mt-4 text-muted">
            Scheduled delivery on approved Central Missouri routes is included in the delivery price.
            We group stops to keep trips efficient. Send your ZIP code and we’ll check your address
            and timing.
          </p>
        </article>
        <article className="rounded-[1.4rem] border border-stone bg-white p-6 sm:p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-forest">Pickup</p>
          <h2 className="mt-2 text-3xl">Save up to $500 with pickup</h2>
          <p className="mt-4 text-muted">
            Save $125 on a quarter, $250 on a half, $375 on a three-quarter or $500 on a whole.
            Pickup is in Laclede County near Richland, Missouri. We’ll confirm the time and exact
            location with you.
          </p>
        </article>
      </div>
    </section>
  );
}
