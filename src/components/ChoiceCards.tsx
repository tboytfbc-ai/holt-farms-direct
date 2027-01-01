type Choice = {
  href: string;
  title: string;
  description: string;
  photo: string;
  photoAlt: string;
};

const CHOICES: Choice[] = [
  {
    href: "/boxes",
    title: "Beef Boxes",
    description: "Ready-made boxes, paid in full",
    photo: "/images/products/family-box.webp",
    photoAlt: "Everyday beef box",
  },
  {
    href: "/bulk",
    title: "Bulk Beef",
    description: "Fill your freezer",
    photo: "/images/products/half.webp",
    photoAlt: "Bulk beef share",
  },
  {
    href: "/cuts",
    title: "Pick Your Cuts",
    description: "Order any cut by the pound",
    photo: "/images/beef-cuts.webp",
    photoAlt: "Individual beef cuts",
  },
  {
    href: "/subscribe",
    title: "Monthly Box",
    description: "Build a box that comes every month",
    photo: "/images/products/grill-masters-box.webp",
    photoAlt: "Monthly beef box",
  },
];

export function ChoiceCards() {
  return (
    <section className="choice-section" aria-labelledby="choice-heading">
      <div className="section-head choice-head">
        <span className="eyebrow">Shop</span>
        <h2 id="choice-heading">Choose how you want your beef.</h2>
      </div>
      <div className="choice-grid">
        {CHOICES.map((choice) => (
          <a key={choice.href} className="choice-card" href={choice.href}>
            <img src={choice.photo} alt={choice.photoAlt} width={640} height={420} />
            <span className="choice-copy">
              <strong>{choice.title}</strong>
              <span>{choice.description}</span>
              <span className="btn">Shop</span>
            </span>
          </a>
        ))}
      </div>
    </section>
  );
}
