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
import { OrderForm } from "./components/OrderForm";
import { Shares } from "./components/Shares";
import { Shop } from "./components/Shop";
import { fetchCatalog, type PublicCatalog } from "./catalogClient";
import { DEFAULT_CATALOG } from "../shared/catalog";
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

  function addProduct(id: string) {
    setQuantities((current) => ({ ...current, [id]: (current[id] ?? 0) + 1 }));
    scrollToOrder();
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
        <Cuts
          cuts={catalog.cuts}
          quantities={cutPounds}
          onQuantityChange={(id, lb) => setCutPounds((current) => ({ ...current, [id]: lb }))}
        />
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
          onQuantityChange={(id, qty) => setQuantities((current) => ({ ...current, [id]: qty }))}
          onCutChange={(id, lb) => setCutPounds((current) => ({ ...current, [id]: lb }))}
          onHandoffChange={setHandoff}
          onFreezerAddonChange={setFreezerAddon}
        />
      </main>
      <Footer />
    </>
  );
}
