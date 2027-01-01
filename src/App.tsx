import { useEffect, useMemo, useState } from "react";
import { ChoiceCards } from "./components/ChoiceCards";
import { Cuts } from "./components/Cuts";
import { Family } from "./components/Family";
import { Faq } from "./components/Faq";
import { Footer } from "./components/Footer";
import { FreezerAddon } from "./components/FreezerAddon";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { OrderBar } from "./components/OrderBar";
import { OrderForm } from "./components/OrderForm";
import { Shares } from "./components/Shares";
import { Shop } from "./components/Shop";
import { ShopSwitch } from "./components/ShopSwitch";
import { TrustStrip } from "./components/TrustStrip";
import { fetchCatalog, type PublicCatalog } from "./catalogClient";
import { DEFAULT_CATALOG } from "../shared/catalog";
import { MAX_BOX_QTY, quoteOrder } from "../shared/pricing";
import type { Handoff } from "./data";
import { loadOrder, saveOrder } from "./orderStorage";
import type { SitePage } from "./routes";

function scrollToOrder() {
  document.getElementById("order")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

const SHOP_PAGES = new Set<SitePage>(["boxes", "bulk", "cuts"]);

export default function App({ page }: { page: SitePage }) {
  const saved = loadOrder();
  const [catalog, setCatalog] = useState<PublicCatalog>({ ...DEFAULT_CATALOG, paymentsEnabled: false });
  const [handoff, setHandoff] = useState<Handoff>(saved.handoff);
  const [quantities, setQuantities] = useState<Record<string, number>>(saved.quantities);
  const [cutPounds, setCutPounds] = useState<Record<string, number>>(saved.cutPounds);
  const [freezerAddon, setFreezerAddon] = useState(saved.freezerAddon);

  useEffect(() => {
    void fetchCatalog().then(setCatalog);
  }, []);

  useEffect(() => {
    saveOrder({ quantities, cutPounds, handoff, freezerAddon });
  }, [quantities, cutPounds, handoff, freezerAddon]);

  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, "");
    if (!hash) return;
    if (hash === "order") {
      scrollToOrder();
      return;
    }
    document.getElementById(hash)?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [page]);

  const boxes = useMemo(() => catalog.products.filter((item) => item.kind === "box"), [catalog]);
  const shares = useMemo(() => catalog.products.filter((item) => item.kind === "share"), [catalog]);
  const showOrder = SHOP_PAGES.has(page);

  const cart = useMemo(
    () => ({
      products: Object.entries(quantities)
        .filter(([, qty]) => qty > 0)
        .map(([id, qty]) => ({ id, qty })),
      cuts: Object.entries(cutPounds)
        .filter(([, lb]) => lb > 0)
        .map(([id, lb]) => ({ id, lb })),
      handoff,
      freezer: freezerAddon,
    }),
    [quantities, cutPounds, handoff, freezerAddon],
  );

  const itemCount =
    cart.products.reduce((sum, item) => sum + item.qty, 0) + cart.cuts.length;

  let estimatedTotal = 0;
  try {
    if (itemCount > 0) estimatedTotal = quoteOrder(catalog, cart).orderTotal;
  } catch {
    estimatedTotal = 0;
  }

  function addProduct(id: string) {
    const product = catalog.products.find((item) => item.id === id);
    setQuantities((current) => {
      const next = (current[id] ?? 0) + 1;
      if (product?.kind === "box") return { ...current, [id]: Math.min(MAX_BOX_QTY, next) };
      return { ...current, [id]: next };
    });
  }

  function addCut(id: string, lb: number) {
    setCutPounds((current) => ({ ...current, [id]: lb }));
  }

  function reviewOrder() {
    if (showOrder) {
      scrollToOrder();
      return;
    }
    window.location.href = "/boxes#order";
  }

  return (
    <>
      <a className="skip-link" href={page === "home" ? "#choices" : "#main"}>
        Skip to content
      </a>
      <Header onRequestPackage={showOrder ? scrollToOrder : undefined} />
      <main id="main">
        {page === "home" ? (
          <>
            <Hero />
            <div id="choices">
              <ChoiceCards />
            </div>
            <TrustStrip />
            <Family />
            <section className="section faq-teaser">
              <div className="section-head">
                <span className="eyebrow">FAQ</span>
                <h2>Questions before you order?</h2>
                <p>
                  Pickup, delivery, deposits, and cut mixes are answered on the FAQ page.
                </p>
                <p>
                  <a className="btn" href="/faq">
                    Read the FAQ
                  </a>
                </p>
              </div>
            </section>
          </>
        ) : null}

        {page === "boxes" || page === "bulk" || page === "cuts" || page === "faq" ? (
          <ShopSwitch current={page} />
        ) : null}

        {page === "boxes" ? <Shop boxes={boxes} onAdd={addProduct} /> : null}
        {page === "bulk" ? (
          <>
            <Shares shares={shares} deliveryFee={catalog.deliveryFee} onAdd={addProduct} />
            <FreezerAddon shares={shares} freezers={catalog.freezers} />
          </>
        ) : null}
        {page === "cuts" ? <Cuts cuts={catalog.cuts} quantities={cutPounds} onAddCut={addCut} /> : null}
        {page === "faq" ? <Faq catalog={catalog} /> : null}

        {showOrder ? (
          <OrderForm
            catalog={catalog}
            quantities={quantities}
            cutPounds={cutPounds}
            handoff={handoff}
            freezerAddon={freezerAddon}
            onQuantityChange={(id, qty) => {
              const product = catalog.products.find((item) => item.id === id);
              const next = Math.max(0, Math.floor(qty) || 0);
              setQuantities((current) => ({
                ...current,
                [id]: product?.kind === "box" ? Math.min(MAX_BOX_QTY, next) : next,
              }));
            }}
            onCutChange={(id, lb) => setCutPounds((current) => ({ ...current, [id]: lb }))}
            onRemoveCut={(id) =>
              setCutPounds((current) => {
                const next = { ...current };
                delete next[id];
                return next;
              })
            }
            onHandoffChange={setHandoff}
            onFreezerAddonChange={setFreezerAddon}
          />
        ) : null}
      </main>
      <Footer />
      {page === "subscribe" ? null : (
        <OrderBar itemCount={itemCount} estimatedTotal={estimatedTotal} onReview={reviewOrder} />
      )}
    </>
  );
}
