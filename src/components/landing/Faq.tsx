import { useState } from "react";
import { Plus } from "lucide-react";
import { useReveal } from "@/hooks/use-reveal";

const QA = [
  {
    q: "Is it really free?",
    a: "You can try it for free.",
  },
  {
    q: "Do I need a computer?",
    a: "Yes, a laptop or desktop. It runs in your browser, so there is nothing to install. It doesn't work on phones yet.",
  },
  {
    q: "What code does it support?",
    a: "Blocks and Arduino C++.",
  },
];

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  const ref = useReveal<HTMLDivElement>();
  return (
    <section id="faq" className="scroll-mt-20 border-t border-wb-line bg-wb-bench py-12 font-ui text-wb-ink sm:py-16">
      <div ref={ref} className="reveal mx-auto grid max-w-[1320px] gap-8 px-5 sm:px-8 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
        <h2
          className="font-brand font-bold text-wb-ink lg:sticky lg:top-28 lg:self-start"
          style={{ fontSize: "clamp(28px, 3.4vw, 48px)", lineHeight: 1.1, letterSpacing: "-0.04em" }}
        >
          Common <span className="text-wb-orange">questions</span>
        </h2>

        <div className="wb-panel divide-y divide-wb-line overflow-hidden">
          {QA.map((item, i) => {
            const isOpen = open === i;
            const id = `faq-${i}`;
            return (
              <div key={item.q}>
                <h3>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={id}
                    onClick={() => setOpen(isOpen ? null : i)}
                    className="flex w-full items-center justify-between gap-6 px-5 py-4 text-left transition-colors hover:bg-wb-bench/60 sm:px-6 sm:py-5"
                  >
                    <span className="text-[16px] font-semibold text-wb-ink sm:text-[17px]">{item.q}</span>
                    <span
                      aria-hidden
                      className={[
                        "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-[transform,background-color,border-color,color] duration-300 ease-out-soft",
                        isOpen ? "rotate-45 border-wb-orange bg-wb-orange text-white" : "border-wb-line bg-white text-wb-ink-2",
                      ].join(" ")}
                    >
                      <Plus className="h-3.5 w-3.5" strokeWidth={2.25} />
                    </span>
                  </button>
                </h3>
                <div
                  id={id}
                  className={["grid transition-all duration-300 ease-out-soft", isOpen ? "visible" : "invisible"].join(" ")}
                  style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
                >
                  <div className="overflow-hidden">
                    <p className="max-w-[44em] px-5 pb-5 text-[15px] leading-[1.7] text-wb-ink-2 sm:px-6">{item.a}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
