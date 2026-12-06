import { Box, Braces, Cpu, Play } from "lucide-react";
import { useReveal } from "@/hooks/use-reveal";

const TOOLS = [
  { icon: Box, name: "CAD", text: "Shape your robot's parts in 3D." },
  { icon: Cpu, name: "Electronics", text: "Wire boards, motors and sensors." },
  { icon: Braces, name: "Code", text: "Use blocks or Arduino C++." },
  { icon: Play, name: "Simulator", text: "Test it with real physics." },
];

/** Says plainly what Constructa is, right after the animation has shown it. */
export function WhatIsIt() {
  const ref = useReveal<HTMLDivElement>();
  return (
    <section id="what" className="scroll-mt-20 border-t border-wb-line bg-wb-bench py-20 font-ui text-wb-ink sm:py-28">
      <div ref={ref} className="reveal mx-auto max-w-[1040px] px-5 sm:px-8">
        <h2
          className="mx-auto max-w-[20em] text-center font-brand font-bold text-wb-ink"
          style={{ fontSize: "clamp(28px, 3.8vw, 52px)", lineHeight: 1.14, letterSpacing: "-0.04em", textWrap: "balance" }}
        >
          Constructa is a <span className="text-wb-orange">complete robot workshop</span> in your browser.
        </h2>
        <ul className="mt-12 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {TOOLS.map(({ icon: Icon, name, text }) => (
            <li key={name} className="rounded-[18px] border border-wb-line bg-white p-5 sm:p-6">
              <span className="flex h-11 w-11 items-center justify-center rounded-[12px] bg-wb-orange text-white">
                <Icon className="h-5 w-5" strokeWidth={2.2} aria-hidden />
              </span>
              <h3 className="mt-5 text-[17px] font-bold text-wb-ink sm:text-[19px]">{name}</h3>
              <p className="mt-1.5 text-[14px] leading-relaxed text-wb-ink-2 sm:text-[15px]">{text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
