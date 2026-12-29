import type { Catalog } from "../../shared/catalog";
import { faqsFromCatalog } from "../data";
import { IconChevronDown } from "./Icons";

export function Faq({ catalog }: { catalog: Catalog }) {
  const faqs = faqsFromCatalog(catalog);
  return (
    <section id="faq" className="section faq">
      <div className="section-head">
        <span className="eyebrow">FAQ</span>
        <h2>Before you order</h2>
      </div>
      <div className="faq-list">
        {faqs.map((item, index) => (
          <details key={item.question} open={index === 0}>
            <summary>
              {item.question}
              <IconChevronDown />
            </summary>
            <p>{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
