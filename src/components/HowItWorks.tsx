import { IconBeef, IconPackageCheck, IconTruck } from "./Icons";

const STEPS = [
  {
    title: "Choose a package",
    body: "Choose everyday boxes, a bulk share, or cuts by the pound, then pick pickup or delivery.",
    icon: IconBeef,
  },
  {
    title: "Confirm your order",
    body: "Pay boxes and cuts in full, or a share deposit, then we confirm availability, total, and handoff.",
    icon: IconPackageCheck,
  },
  {
    title: "Fill your freezer",
    body: "Meet us at the pickup point or have your frozen beef delivered on an agreed route.",
    icon: IconTruck,
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="section how">
      <div className="section-head">
        <span className="eyebrow">How it works</span>
        <h2>From our farm to your kitchen.</h2>
      </div>
      <div className="steps">
        {STEPS.map((step) => {
          const Icon = step.icon;
          return (
            <article className="step" key={step.title}>
              <div className="step-icon">
                <Icon size={36} strokeWidth={1.4} />
              </div>
              <h3>{step.title}</h3>
              <p>{step.body}</p>
            </article>
          );
        })}
      </div>
    </section>
  );
}
