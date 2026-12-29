import { IconPackageCheck, IconShieldCheck, IconSprout, IconTruck } from "./Icons";

type HeroProps = {
  onRequestPackage: () => void;
};

export function Hero({ onRequestPackage }: HeroProps) {
  return (
    <>
      <section id="top" className="hero">
        <div className="hero-inner">
          <div className="eyebrow gold">Laclede County · Central Missouri</div>
          <h1>{"Missouri beef.\nFrom our pasture\nto your freezer."}</h1>
          <p>
            Family owned and operated in Central Missouri. Our cattle are grass raised and grain
            finished for rich, delicious beef. Choose the package that fits your family.
          </p>
          <div className="hero-actions">
            <button type="button" className="btn light" onClick={onRequestPackage}>
              Request a Package
            </button>
            <a className="hero-link" href="#packages">
              See packages
            </a>
          </div>
        </div>
      </section>
      <div className="trust">
        <span>
          <IconSprout size={20} /> Grass raised, grain finished
        </span>
        <span>
          <IconShieldCheck size={20} /> No added growth hormones
        </span>
        <span>
          <IconTruck size={20} /> Scheduled delivery included
        </span>
        <span>
          <IconPackageCheck size={20} /> Save up to $500 with pickup
        </span>
      </div>
    </>
  );
}
