import { IconPackageCheck, IconShieldCheck, IconSprout, IconTruck } from "./Icons";

export function Hero() {
  return (
    <>
      <section id="top" className="hero hero-short">
        <div className="hero-inner">
          <div className="eyebrow gold">Laclede County · Central Missouri</div>
          <h1>{"Missouri beef.\nFrom our pasture\nto your freezer."}</h1>
          <p>
            Family owned and operated in Central Missouri. Grass raised, grain finished beef from
            Holt Farms.
          </p>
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
          <IconTruck size={20} /> Delivery for a flat $250
        </span>
        <span>
          <IconPackageCheck size={20} /> Pickup at the farm
        </span>
      </div>
    </>
  );
}
