import { useState } from "react";
import { NAV_LINKS } from "../data";
import { IconMenu } from "./Icons";

type HeaderProps = {
  onRequestPackage?: () => void;
  homeHref?: string;
  subscribePage?: boolean;
};

export function Header({ onRequestPackage, homeHref = "#top", subscribePage = false }: HeaderProps) {
  const [open, setOpen] = useState(false);
  const links = [
    ...NAV_LINKS.map((link) => ({
      href: subscribePage ? `/${link.href}` : link.href,
      label: link.label,
    })),
    { href: "/subscribe", label: "Monthly Box" },
  ];

  function requestPackage() {
    if (onRequestPackage) {
      onRequestPackage();
      return;
    }
    window.location.href = "/#order";
  }

  return (
    <header className="header">
      <div className="nav">
        <a href={homeHref} className="farm-logo" aria-label="Holt Farms home">
          <img
            src="/images/Holt-Farms-Name-Logo.png"
            alt="Holt Farms"
            width={950}
            height={112}
          />
        </a>

        <div className="nav-actions">
          <nav
            id="main-navigation"
            className={open ? "open" : ""}
            aria-label="Primary"
          >
            {links.map((link) => (
              <a key={link.href} href={link.href} onClick={() => setOpen(false)}>
                {link.label}
              </a>
            ))}
            <button
              type="button"
              className="btn header-cta-mobile"
              onClick={() => {
                setOpen(false);
                requestPackage();
              }}
            >
              Request a Package
            </button>
          </nav>

          <button type="button" className="btn header-cta" onClick={requestPackage}>
            Request a Package
          </button>

          <button
            type="button"
            className="hamb"
            aria-label="Toggle navigation"
            aria-expanded={open}
            aria-controls="main-navigation"
            onClick={() => setOpen((value) => !value)}
          >
            <IconMenu />
          </button>
        </div>
      </div>
    </header>
  );
}
