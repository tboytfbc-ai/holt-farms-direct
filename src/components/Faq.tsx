import { useState } from "react";
import { FAQS } from "../data";

export function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section id="faq" className="scroll-mt-24 bg-white/60 px-4 py-16 sm:px-6">
      <div className="mx-auto max-w-3xl">
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-forest">FAQ</p>
        <h2 className="mt-2 text-3xl sm:text-4xl">Before you order</h2>
        <div className="mt-8 divide-y divide-stone rounded-[1.4rem] border border-stone bg-white">
          {FAQS.map((item, index) => {
            const open = openIndex === index;
            return (
              <div key={item.question}>
                <h3>
                  <button
                    type="button"
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-semibold"
                    aria-expanded={open}
                    onClick={() => setOpenIndex(open ? null : index)}
                  >
                    {item.question}
                    <span aria-hidden="true" className="text-forest">
                      {open ? "–" : "+"}
                    </span>
                  </button>
                </h3>
                {open ? <p className="px-5 pb-5 text-muted">{item.answer}</p> : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
