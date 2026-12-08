import { ArrowUpRight } from "lucide-react";
import { useHasAccount } from "@/hooks/use-has-account";
import { useReveal } from "@/hooks/use-reveal";
import { RobotLink } from "./TrialLink";
import { ROBOTS } from "./robots";

export function RobotGallery() {
  const hasAccount = useHasAccount();
  const ref = useReveal<HTMLDivElement>();
  return (
    // on wide screens the whole section is exactly one screen below the header
    <section
      id="robots"
      className="scroll-mt-[76px] border-t border-wb-line bg-wb-canvas py-12 font-ui text-wb-ink lg:flex lg:h-[max(540px,calc(100svh-76px))] lg:flex-col lg:py-[min(3.2vh,40px)]"
    >
      <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:flex lg:min-h-0 lg:flex-1 lg:flex-col">
        <div ref={ref} className="reveal text-center">
          <h2
            className="font-brand font-bold text-wb-ink"
            style={{
              fontSize: "clamp(28px, min(3.4vw, 5.6vh), 48px)",
              lineHeight: 1.1,
              letterSpacing: "-0.04em",
            }}
          >
            Robots made in <span className="text-wb-orange">Constructa</span>
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-wb-ink-2 sm:text-[16px]">
            {hasAccount ? "Open your workshop and build your own." : "Click one to open it and watch it run. No account needed."}
          </p>
        </div>

        <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:mt-[min(2.6vh,28px)] lg:min-h-0 lg:flex-1 lg:grid-cols-4">
          {ROBOTS.map((r) => (
            <li key={r.name} className="lg:min-h-0">
              <RobotLink
                preset={r.preset}
                className="group flex h-full flex-col overflow-hidden rounded-[18px] border border-wb-line bg-white transition-colors duration-300 hover:border-wb-orange focus-visible:border-wb-orange"
              >
                <span
                  className="relative block aspect-square lg:aspect-auto lg:min-h-0 lg:flex-1"
                >
                  <span className="absolute inset-0 flex items-center justify-center p-[6%]">
                    <img
                      src={r.image}
                      alt={r.name}
                      loading="lazy"
                      className="max-h-full max-w-full object-contain transition-transform duration-500 ease-out group-hover:scale-[1.05] motion-reduce:transition-none"
                    />
                  </span>
                </span>
                <span className="flex items-start justify-between gap-2 border-t border-wb-line px-3.5 py-3">
                  <span className="min-w-0">
                    <span className="block text-[14.5px] font-bold leading-tight text-wb-ink">
                      {r.name}
                    </span>
                    <span className="mt-1 block text-[12.5px] leading-snug text-wb-ink-2">
                      {r.about}
                    </span>
                  </span>
                  <ArrowUpRight aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-wb-orange" />
                </span>
              </RobotLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
