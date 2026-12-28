const STEPS = [
  {
    number: "1",
    title: "Choose a package",
    body: "Pick your standard package size and choose pickup or delivery.",
  },
  {
    number: "2",
    title: "Confirm your order",
    body: "Holt Farms Direct confirms the available assortment, your total and handoff date before you pay.",
  },
  {
    number: "3",
    title: "Fill your freezer",
    body: "Meet us at the pickup point or have your frozen beef delivered on an agreed route.",
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="scroll-mt-24 px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-6xl">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-forest">How it works</p>
        <h2 className="mt-2 text-3xl sm:text-4xl">From our farm to your kitchen.</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {STEPS.map((step) => (
            <article key={step.number} className="rounded-[1.4rem] border border-stone bg-white p-6">
              <p className="font-display text-3xl text-forest">{step.number}</p>
              <h3 className="mt-3 text-2xl">{step.title}</h3>
              <p className="mt-2 text-muted">{step.body}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
