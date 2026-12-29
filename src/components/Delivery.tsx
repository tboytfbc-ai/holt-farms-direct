import { IconMapPin } from "./Icons";

export function Delivery() {
  return (
    <section id="delivery" className="section delivery">
      <div>
        <span className="eyebrow">Delivery</span>
        <h2>We’ll bring it to you.</h2>
        <p>
          Scheduled delivery on approved Central Missouri routes is included in the delivery price.
          We group stops to keep trips efficient. Send your ZIP code and we’ll check your address
          and timing.
        </p>
      </div>
      <div className="delivery-card">
        <IconMapPin />
        <span className="eyebrow">Pickup</span>
        <h3>Save up to $480 with pickup</h3>
        <p>
          Save $120 on a quarter, $240 on a half, $360 on a three-quarter or $480 on a whole. Pickup
          is in Laclede County near Richland, Missouri. We’ll confirm the time and exact location
          with you.
        </p>
      </div>
    </section>
  );
}
