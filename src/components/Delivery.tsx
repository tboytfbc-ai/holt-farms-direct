import { DELIVERY_FEE } from "../../shared/catalog";
import { formatMoney } from "../money";
import { IconMapPin } from "./Icons";

export function Delivery() {
  return (
    <section id="delivery" className="section delivery">
      <div>
        <span className="eyebrow">Delivery</span>
        <h2>We’ll bring it to you.</h2>
        <p>
          Scheduled delivery on approved Central Missouri routes is a flat {formatMoney(DELIVERY_FEE)},
          collected with the balance at handoff. Everyday boxes can ride along on a bulk-share
          delivery. Send your ZIP code and we’ll check your address and timing.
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
