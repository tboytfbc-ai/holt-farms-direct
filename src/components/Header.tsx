import { useState } from "react";
import { NAV_LINKS } from "../data";

type HeaderProps = {
  onRequestPackage: () => void;
};

export function Header({ onRequestPackage }: HeaderProps) {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-stone/80 bg-cream/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <a href="#top" className="flex min-w-0 items-center" aria-label="Holt Farms home">
          <img
            src="/images/Holt-Farms-Name-Logo.png"
            alt="Holt Farms"
            className="logo-blend h-7 w-auto max-w-[128px] object-contain sm:h-9 sm:max-w-[240px]"
          />
        </a>

        <nav className="hidden items-center gap-6 lg:flex" aria-label="Primary">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-semibold text-ink/80 transition hover:text-forest"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRequestPackage}
            className="inline-flex shrink-0 rounded-full bg-forest px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-forest-dark sm:px-4 sm:text-sm"
          >
            <span className="sm:hidden">Request</span>
            <span className="hidden sm:inline">Request a Package</span>
          </button>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-stone bg-white lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            onClick={() => setOpen((value) => !value)}
          >
            <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
            <span aria-hidden="true" className="text-lg leading-none">
              {open ? "×" : "☰"}
            </span>
          </button>
        </div>
      </div>

      {open ? (
        <div id="mobile-nav" className="border-t border-stone bg-cream px-4 py-4 lg:hidden">
          <nav className="flex flex-col gap-3" aria-label="Mobile">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-lg px-2 py-2 text-base font-semibold text-ink"
                onClick={() => setOpen(false)}
              >
                {link.label}
              </a>
            ))}
            <button
              type="button"
              onClick={() => {
                setOpen(false);
                onRequestPackage();
              }}
              className="mt-1 rounded-full bg-forest px-4 py-3 text-sm font-semibold text-white"
            >
              Request a Package
            </button>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
