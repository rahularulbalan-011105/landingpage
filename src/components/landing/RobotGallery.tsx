import { ArrowUpRight } from "lucide-react";
import { useReveal } from "@/hooks/use-reveal";
import { TrialLink } from "./TrialLink";

// Starter robots from the editor itself, drawn by the editor's own renderer
// (tools/robot-renders). The descriptions follow the starter-project text in the editor.
// The first one is the tall feature tile on wide screens.
// `preset` is the robot's starter-project file in the editor (public/presets/<preset>.json,
// listed in the editor's src/utils/presets.js): clicking a card opens that robot, fully built.
const ROBOTS = [
  {
    preset: "humanoid",
    name: "Humanoid robot",
    about: "18 servos and an IMU. It walks and waves.",
    image: "/robots/render/humanoid.webp",
  },
  {
    preset: "mars-rover",
    name: "Mars rover",
    about: "Four mecanum wheels, a robot arm and a camera mast.",
    image: "/robots/render/mars-rover.webp",
  },
  {
    preset: "robot-dog",
    name: "Robot dog",
    about: "Twelve servos. It walks and wags its tail.",
    image: "/robots/render/robot-dog.webp",
  },
  {
    preset: "2-wheel-chassis",
    name: "2-wheel robot car",
    about: "Two motors and wheels. The easiest robot to drive.",
    image: "/robots/render/2-wheel-chassis.webp",
  },
  {
    preset: "solarvision-rover",
    name: "Solarvision rover",
    about: "A screen face and two arms that carry a ball.",
    image: "/robots/render/solarvision-rover.webp",
  },
];

export function RobotGallery() {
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
            Open any of these as a starting point, then change it however you like.
          </p>
        </div>

        <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:mt-[min(2.6vh,28px)] lg:min-h-0 lg:flex-1 lg:grid-cols-5">
          {ROBOTS.map((r, i) => (
            <li key={r.name} className={`lg:min-h-0 ${i === 0 ? "col-span-2 lg:col-span-1" : ""}`}>
              <TrialLink
                preset={r.preset}
                className="group flex h-full flex-col overflow-hidden rounded-[18px] border border-wb-line bg-white transition-colors duration-300 hover:border-wb-orange focus-visible:border-wb-orange"
              >
                <span
                  className={`relative block lg:aspect-auto lg:min-h-0 lg:flex-1 ${i === 0 ? "aspect-[4/3]" : "aspect-square"}`}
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
              </TrialLink>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
