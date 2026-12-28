import { CONTACT_EMAIL, CONTACT_PHONE, CONTACT_PHONE_HREF } from "../data";

export function Footer() {
  return (
    <footer className="border-t border-stone bg-forest text-cream">
      <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="flex items-center gap-4">
          <img
            src="/images/Holt-Farms-Butcher-Sticker-Transparent.png"
            alt=""
            className="h-16 w-16 object-contain brightness-0 invert"
          />
          <div>
            <p className="font-display text-2xl">Holt Farms</p>
            <p className="text-sm text-cream/80">Sold and delivered by Holt Farms Direct</p>
          </div>
        </div>
        <div className="text-sm text-cream/90">
          <p>
            <a className="underline-offset-2 hover:underline" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
          </p>
          <p className="mt-1">
            <a className="underline-offset-2 hover:underline" href={CONTACT_PHONE_HREF}>
              {CONTACT_PHONE}
            </a>
          </p>
          <p className="mt-4 text-cream/75">
            © 2026 Holt Farms. Beef sales and fulfillment by Holt Farms Direct.
          </p>
        </div>
      </div>
    </footer>
  );
}
