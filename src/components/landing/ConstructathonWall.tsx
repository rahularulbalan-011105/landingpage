import { SectionHead } from "./SectionHead";

/**
 * Constructathon recap: builders at work on the day and the robots they made,
 * laid out as one wall, then a running line of everything built in Constructa.
 */

const FACTS = [
  { value: "1 day", label: "to design, wire and code" },
  { value: "20", label: "robots built" },
  { value: "₹10,000", label: "cash prize + kit" },
];

type Tile =
  | { kind: "photo"; src: string; alt: string; caption: string; span: string; pos?: string }
  | { kind: "robot"; src: string; alt: string; span?: string };

// Laid out to fill a 6-column grid exactly (dense flow).
const WALL: Tile[] = [
  { kind: "photo", src: "/constructathon/build-1.jpg", alt: "Building a scorpion robot in Constructa", caption: "Building a scorpion striker", span: "col-span-2 row-span-2 lg:row-span-3", pos: "50% 60%" },
  { kind: "robot", src: "/robots/spider.png", alt: "Six-legged spider robot", span: "col-span-2 row-span-2" },
  { kind: "robot", src: "/constructathon/wall-humanoid.png", alt: "Humanoid robot" },
  { kind: "robot", src: "/constructathon/wall-quad.png", alt: "Four-legged robot" },
  { kind: "robot", src: "/constructathon/wall-battle.png", alt: "Battle bot" },
  { kind: "robot", src: "/constructathon/wall-duck.png", alt: "Two-legged duck robot" },
  { kind: "robot", src: "/constructathon/wall-car.png", alt: "Wheeled car robot" },
  { kind: "robot", src: "/constructathon/wall-scorpion.png", alt: "Scorpion robot with claws" },
  { kind: "photo", src: "/constructathon/build-2.jpg", alt: "Placing an Arduino and a servo in Constructa", caption: "Placing an Arduino and a servo", span: "col-span-2 row-span-2 lg:row-span-3", pos: "50% 45%" },
  { kind: "photo", src: "/constructathon/build-3.jpg", alt: "Designing a battle bot in Constructa", caption: "Designing a battle bot", span: "col-span-2 row-span-2 lg:col-span-4", pos: "45% 52%" },
];

// Everything built in Constructa, for the running line.
const STRIP = [
  "/constructathon/wall-humanoid.png",
  "/robots/spider.png",
  "/constructathon/wall-quad.png",
  "/robots/car.png",
  "/constructathon/wall-battle.png",
  "/robots/highfive.png",
  "/robots/gripper.png",
  "/constructathon/wall-duck.png",
];

export function ConstructathonWall() {
  return (
    <section id="constructathon" className="scroll-mt-20 bg-wb-canvas pb-4 pt-28 font-ui text-wb-ink sm:pt-36">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <SectionHead
          eyebrow="Constructathon · 12 Sept 2026"
          title="One day. Twenty robots. Built in Constructa."
          aside="Our first build challenge. No templates and no limits: builders designed, wired and coded any robot they wanted, in a single day."
        />

        <dl className="mt-10 grid grid-cols-3 gap-6 border-y border-wb-line py-6 sm:gap-10">
          {FACTS.map((f) => (
            <div key={f.label} className="flex flex-col">
              <dt className="order-last mt-2 text-[13px] leading-snug text-wb-ink-3">{f.label}</dt>
              <dd
                className="font-brand font-bold tabular-nums text-wb-ink"
                style={{ fontSize: "clamp(24px, 2.8vw, 40px)", letterSpacing: "-0.04em", lineHeight: 1 }}
              >
                {f.value}
              </dd>
            </div>
          ))}
        </dl>

        {/* The wall */}
        <div className="mt-8 grid grid-flow-row-dense auto-rows-[132px] grid-cols-2 gap-3 sm:auto-rows-[150px] sm:grid-cols-4 lg:auto-rows-[136px] lg:grid-cols-6 lg:gap-4">
          {WALL.map((t, idx) =>
            t.kind === "photo" ? (
              <figure key={idx} className={`group relative overflow-hidden rounded-[18px] bg-wb-bench ${t.span}`}>
                <img
                  src={t.src}
                  alt={t.alt}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                  style={{ objectPosition: t.pos }}
                />
                <figcaption className="absolute bottom-3 left-3 rounded-[9px] bg-white/92 px-2.5 py-1 text-[12px] font-semibold text-wb-ink backdrop-blur">
                  {t.caption}
                </figcaption>
              </figure>
            ) : (
              <div key={idx} className={`overflow-hidden rounded-[18px] border border-wb-line bg-white ${t.span ?? ""}`}>
                <img src={t.src} alt={t.alt} loading="lazy" className="h-full w-full scale-[1.04] object-cover" />
              </div>
            ),
          )}
        </div>
      </div>

      {/* Running line: everything built in Constructa */}
      <div className="relative mt-12 overflow-hidden" aria-label="Robots built in Constructa">
        <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-white to-transparent sm:w-32" />
        <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-white to-transparent sm:w-32" />
        <ul className="wb-marquee flex w-max gap-3">
          {[...STRIP, ...STRIP].map((src, i) => (
            <li
              key={i}
              aria-hidden={i >= STRIP.length}
              className="h-[118px] w-[132px] shrink-0 overflow-hidden rounded-[14px] border border-wb-line bg-white sm:h-[138px] sm:w-[156px]"
            >
              <img src={src} alt="" loading="lazy" className="h-full w-full scale-[1.04] object-cover" />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
