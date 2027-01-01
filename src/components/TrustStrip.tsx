import { IconPackageCheck, IconShieldCheck, IconSprout, IconTruck } from "./Icons";

export function TrustStrip() {
  return (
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
  );
}
