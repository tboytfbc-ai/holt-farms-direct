import { useState } from "react";
import { Delivery } from "./components/Delivery";
import { Family } from "./components/Family";
import { Faq } from "./components/Faq";
import { Footer } from "./components/Footer";
import { FreezerAddon } from "./components/FreezerAddon";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { HowItWorks } from "./components/HowItWorks";
import { OrderForm } from "./components/OrderForm";
import { Packages } from "./components/Packages";
import type { Handoff, PackageChoice, PackageId } from "./data";

function scrollToOrder() {
  document.getElementById("order")?.scrollIntoView({ behavior: "smooth", block: "start" });
}

export default function App() {
  const [handoff, setHandoff] = useState<Handoff>("delivery");
  const [packageChoice, setPackageChoice] = useState<PackageChoice | "">("");
  const [freezerAddon, setFreezerAddon] = useState(false);

  function requestPackage() {
    scrollToOrder();
  }

  function selectPackage(id: PackageId) {
    setPackageChoice(id);
    scrollToOrder();
  }

  function addFreezerWithPackage(id: PackageId) {
    setPackageChoice(id);
    setFreezerAddon(true);
    scrollToOrder();
  }

  function joinAvailability() {
    setPackageChoice("availability");
    setFreezerAddon(false);
    scrollToOrder();
  }

  return (
    <>
      <a className="skip-link" href="#packages">
        Skip to packages
      </a>
      <Header onRequestPackage={requestPackage} />
      <main>
        <Hero onRequestPackage={requestPackage} />
        <Packages
          handoff={handoff}
          onHandoffChange={setHandoff}
          onSelectPackage={selectPackage}
          onJoinAvailability={joinAvailability}
        />
        <FreezerAddon onAddWithPackage={addFreezerWithPackage} />
        <HowItWorks />
        <Family />
        <Delivery />
        <Faq />
        <OrderForm
          packageChoice={packageChoice}
          handoff={handoff}
          freezerAddon={freezerAddon}
          onPackageChoiceChange={setPackageChoice}
          onHandoffChange={setHandoff}
          onFreezerAddonChange={setFreezerAddon}
        />
      </main>
      <Footer />
    </>
  );
}
