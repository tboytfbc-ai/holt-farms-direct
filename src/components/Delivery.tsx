import { DELIVERY_FEE, formatMoney } from "../data";
import { IconMapPin } from "./Icons";

export function Delivery() {
  return (
    <section id="delivery" className="section delivery">
      <div>
        <span className="eyebrow">Delivery</span>
        <h2>We’ll bring it to you.</h2>
        <p>
          Scheduled delivery on approved Central Missouri routes is a flat {formatMoney(DELIVERY_FEE)},
          no matter the package size. We group stops to keep trips efficient. Send your ZIP code and
          we’ll check your address and timing.
        </p>
      </div>
      <div className="delivery-card">
        <IconMapPin />
        <span className="eyebrow">Pickup</span>
        <h3>Pickup at the farm</h3>
        <p>
          Pickup at the farm is the package price. Pickup is in Laclede County near Richland,
          Missouri. We’ll confirm the time and exact location with you.
        </p>
      </div>
    </section>
  );
}
