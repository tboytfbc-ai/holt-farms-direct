import { useState, type ReactNode } from "react";
import { normalizePhoto, type CatalogProduct } from "../../shared/catalog";

type MixTone = "ground" | "steaks" | "roasts" | "stew" | "specialty";

type MixPortion = {
  key: string;
  label: string;
  lbs: number;
  tone: MixTone;
};

function toneFor(label: string): MixTone {
  const text = label.toLowerCase();
  if (text.includes("ground")) return "ground";
  if (text.includes("steak")) return "steaks";
  if (text.includes("roast")) return "roasts";
  if (text.includes("stew")) return "stew";
  return "specialty";
}

function parseLbs(text: string): number | null {
  const match = text.match(/(\d+(?:\.\d+)?)/);
  if (!match) return null;
  const lbs = Number(match[1]);
  return Number.isFinite(lbs) && lbs > 0 ? lbs : null;
}

export function portionsFor(product: CatalogProduct): MixPortion[] {
  if (product.cutMix.length) {
    return product.cutMix.flatMap((item) => {
      const lbs = parseLbs(item.amount);
      if (lbs === null) return [];
      return [{ key: item.label, label: item.label, lbs, tone: toneFor(item.label) }];
    });
  }

  return product.contents.flatMap((item) => {
    const lbs = parseLbs(item);
    if (lbs === null) return [];
    const label = item.replace(/^\d+(?:\.\d+)?\s*lbs?\s+/i, "").trim() || item;
    return [{ key: item, label, lbs, tone: toneFor(item) }];
  });
}

function MixIcon({ tone }: { tone: MixTone }) {
  const paths: Record<MixTone, ReactNode> = {
    ground: (
      <>
        <circle cx="8" cy="10" r="2.2" />
        <circle cx="14.5" cy="8.5" r="2" />
        <circle cx="12" cy="14.5" r="2.4" />
      </>
    ),
    steaks: (
      <>
        <path d="M5 14c2.5-6 11.5-6 14 0" />
        <path d="M6.5 16.5h11" />
        <path d="M8 11.5c1.2 1.4 2.6 1.4 4 0s2.8-1.4 4 0" />
      </>
    ),
    roasts: (
      <>
        <ellipse cx="12" cy="12" rx="7" ry="5" />
        <path d="M8 12h8" />
      </>
    ),
    stew: (
      <>
        <rect x="6" y="7" width="5" height="5" rx="1" />
        <rect x="13" y="8" width="5" height="5" rx="1" />
        <rect x="9" y="13" width="5" height="5" rx="1" />
      </>
    ),
    specialty: (
      <>
        <path d="M12 4.5 14.2 9l5 .7-3.6 3.5.9 5-4.5-2.4L7.5 18.2l.9-5L4.8 9.7 9.8 9z" />
      </>
    ),
  };

  return (
    <svg
      className="mix-icon"
      viewBox="0 0 24 24"
      width="14"
      height="14"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {paths[tone]}
    </svg>
  );
}

function formatLbs(lbs: number): string {
  return Number.isInteger(lbs) ? `${lbs} lb` : `${lbs} lb`;
}

export function ProductVisual({ product }: { product: CatalogProduct }) {
  const [failed, setFailed] = useState(false);
  const photo = normalizePhoto(product.photo);
  const showPhoto = Boolean(photo) && !failed;
  const portions = portionsFor(product);
  const total = portions.reduce((sum, item) => sum + item.lbs, 0);

  return (
    <div className="product-visual">
      {showPhoto ? (
        <figure className="product-photo-wrap">
          <img
            className="product-photo"
            src={photo ?? ""}
            alt={`${product.name} example package`}
            width={1200}
            height={1200}
            onError={() => setFailed(true)}
          />
          <figcaption>Example of package size. Actual cuts and packaging may vary.</figcaption>
        </figure>
      ) : (
        <div className="product-mark">
          <img
            src="/images/Holt-Farms-Butcher-Sticker-Transparent.png"
            alt=""
            width={220}
            height={220}
          />
        </div>
      )}
      {portions.length > 0 && total > 0 ? (
        <div className="product-mix">
          <div className="mix-bar" aria-hidden="true">
            {portions.map((item) => (
              <span
                key={item.key}
                className={`mix-seg mix-${item.tone}`}
                style={{ flexGrow: item.lbs }}
              />
            ))}
          </div>
          <ul className="mix-chips">
            {portions.map((item) => (
              <li key={item.key} className={`mix-chip mix-${item.tone}`}>
                <MixIcon tone={item.tone} />
                <span>
                  {formatLbs(item.lbs)} {item.label}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
