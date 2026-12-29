import { useEffect, useMemo, useState } from "react";
import { Cuts } from "./components/Cuts";
import { Delivery } from "./components/Delivery";
import { Family } from "./components/Family";
import { Faq } from "./components/Faq";
import { Footer } from "./components/Footer";
import { FreezerAddon } from "./components/FreezerAddon";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { HowItWorks } from "./components/HowItWorks";
import { OrderBar } from "./components/OrderBar";
import { OrderForm } from "./components/OrderForm";
import { Shares } from "./components/Shares";
import { Shop } from "./components/Shop";
import { fetchCatalog, type PublicCatalog } from "./catalogClient";
import { DEFAULT_CATALOG } from "../shared/catalog";
import { MAX_BOX_QTY, quoteOrder } from "../shared/pricing";
import type { Handoff } from "./data";

function scrollToOrder() {
  document.getElementById("order")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export default function App() {
  const [catalog, setCatalog] = useState<PublicCatalog>({ ...DEFAULT_CATALOG, paymentsEnabled: false });
  const [handoff, setHandoff] = useState<Handoff>("pickup");
  const [quantities, setQuantities] = useState<Record<string, number>>({});
  const [cutPounds, setCutPounds] = useState<Record<string, number>>({});
  const [freezerAddon, setFreezerAddon] = useState(false);

  useEffect(() => {
    void fetchCatalog().then(setCatalog);
  }, []);

  const boxes = useMemo(() => catalog.products.filter((item) => item.kind === "box"), [catalog]);
  const shares = useMemo(() => catalog.products.filter((item) => item.kind === "share"), [catalog]);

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

  return (
    <>
      <a className="skip-link" href="#shop">
        Skip to shop
      </a>
      <Header onRequestPackage={scrollToOrder} />
      <main>
        <Hero onRequestPackage={scrollToOrder} />
        <Shop boxes={boxes} onAdd={addProduct} />
        <Shares shares={shares} deliveryFee={catalog.deliveryFee} onAdd={addProduct} />
        <FreezerAddon shares={shares} freezers={catalog.freezers} />
        <Cuts cuts={catalog.cuts} quantities={cutPounds} onAddCut={addCut} />
        <HowItWorks />
        <Family />
        <Delivery />
        <Faq catalog={catalog} />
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
      </main>
      <Footer />
      <OrderBar itemCount={itemCount} estimatedTotal={estimatedTotal} onReview={scrollToOrder} />
    </>
  );
}
