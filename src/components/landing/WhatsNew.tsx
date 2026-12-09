import { Check, Lock } from "lucide-react";
import { SectionHead } from "./SectionHead";

/**
 * Release timeline: every shipped release up to the current one (v1.3) and a locked v2.0 teaser.
 * Release contents mirror the editor's shipped features; v2.0 is hinted, never named.
 */

type Release = {
  version: string;
  name: string;
  date: string;
  status: "Launched" | "Live now";
  summary: string;
  items: string[];
};

const RELEASES: Release[] = [
  {
    version: "v1.0",
    name: "Constructa launch",
    date: "Sept 2026",
    status: "Launched",
    summary: "The whole workshop in your browser: design, wire, code and simulate.",
    items: [
      "3D CAD: shapes, combine and cut, extrude, slice, import STL and GLB",
      "Electronics library: Arduino Uno, SUBO, servos, motors and 8 sensors",
      "Drag-and-drop wiring, colour-coded pin to pin",
      "Arduino C++ editor with error hints, plus Block Coding",
      "Drive wheeled robots in the simulator",
      "7 ready-made robots, share links and STL export",
    ],
  },
  {
    version: "v1.1",
    name: "Real Physics",
    date: "Oct 2026",
    status: "Launched",
    summary: "Walking robots now run on a real physics engine, 240 times a second.",
    items: [
      "Real joints, torque and ground contact for legged robots",
      "Servo models (SG90, MG90S, MG996R, DS3218) that heat up and drain the battery",
      "Read the IMU, encoders and battery from your code",
      "walk() and turn(): your robot finds its own gait",
      "Terrain: slopes, stairs, rocks and gaps on Earth, Moon, Mars or in zero-g",
      "Live debug view: centre of mass, contact forces, servo temperature",
    ],
  },
  {
    version: "v1.2",
    name: "New look, easier wiring",
    date: "Oct – Nov 2026",
    status: "Launched",
    summary: "A fresh workshop, wiring you can see, and tutorials built in.",
    items: [
      "New UI: a fresh dashboard for all your robots, in 11 languages",
      "Wiring made easy: drag a wire pin to pin and see every connection",
      "Tutorials play right inside Constructa, no leaving the page",
      "Community open to everyone, and one-link robot sharing",
      "Sign in with Google, and reset passwords by email link or code",
    ],
  },
  {
    version: "v1.3",
    name: "Parts & test fields",
    date: "Nov 2026",
    status: "Live now",
    summary: "More to build with, and real courses to test it on.",
    items: [
      "12 new parts: gripper, 16-servo PCA9685 driver, stepper and encoder motors, L298N driver, wheels",
      "Test fields: line tracks, obstacle course, maze, sumo ring, colour patches",
      "IR, ultrasonic, colour and light sensors read the field",
      "A starter sketch for every field",
    ],
  },
];

export function WhatsNew() {
  return (
    <section id="whats-new" className="scroll-mt-20 bg-wb-canvas pt-28 font-ui text-wb-ink sm:pt-36">
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <SectionHead
          eyebrow="What's new"
          title="Constructa keeps getting better."
          aside="Every update ships free, straight to your browser. Here's where we've been and what's next."
        />

        <ol className="mt-14 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-5">
          <li>
            <TeaserCard />
          </li>
          {[...RELEASES].reverse().map((r) => (
            <li key={r.version}>
              <ReleaseCard {...r} />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function ReleaseCard({ version, name, date, status, summary, items }: Release) {
  const live = status === "Live now";
  return (
    <article
      className={[
        "flex h-full flex-col rounded-[20px] p-6 sm:p-7",
        live ? "wb-panel ring-2 ring-wb-orange" : "border border-wb-line bg-wb-bench",
      ].join(" ")}
    >
      <div className="flex items-center gap-2.5">
        <span className="rounded-[8px] bg-wb-ink px-2 py-0.5 font-key text-[12px] font-medium text-white">{version}</span>
        <span className="font-key text-[12px] text-wb-ink-3">{date}</span>
        <span
          className={[
            "ml-auto inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11.5px] font-semibold",
            live ? "bg-[#FFF0E9] text-wb-orange" : "bg-white text-wb-ink-2",
          ].join(" ")}
        >
          {live && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-wb-orange" />}
          {status}
        </span>
      </div>
      <h3 className="mt-5 font-brand text-[26px] font-bold leading-tight text-wb-ink" style={{ letterSpacing: "-0.04em" }}>
        {name}
      </h3>
      <p className="mt-2 text-[14.5px] leading-[1.6] text-wb-ink-2">{summary}</p>
      <ul className="mt-5 space-y-2.5 border-t border-wb-line pt-5">
        {items.map((it) => (
          <li key={it} className="flex gap-2.5 text-[14px] leading-[1.5] text-wb-ink-2">
            <Check className="mt-[3px] h-3.5 w-3.5 shrink-0 text-wb-axis" strokeWidth={3} />
            {it}
          </li>
        ))}
      </ul>
    </article>
  );
}

/** v2.0: shown, never named. Two silhouettes face off across a charged line. */
function TeaserCard() {
  const silhouette = "brightness(0) invert(1)";
  return (
    <article className="relative flex h-full min-h-[460px] flex-col overflow-hidden rounded-[20px] bg-wb-ink p-6 text-white sm:p-7">
      <div className="relative z-10 flex items-center gap-2.5">
        <span className="rounded-[8px] bg-white px-2 py-0.5 font-key text-[12px] font-medium text-wb-ink">v2.0</span>
        <span className="font-key text-[12px] text-white/55">Dec 2026</span>
        <span className="ml-auto inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-0.5 text-[11.5px] font-semibold text-white/80">
          <Lock className="h-3 w-3" strokeWidth={2.5} />
          Coming soon
        </span>
      </div>

      <h3 className="relative z-10 mt-5 flex items-center gap-2 font-brand text-[26px] font-bold leading-tight" style={{ letterSpacing: "-0.04em" }}>
        <span className="sr-only">Name revealed at launch</span>
        <span aria-hidden className="inline-block h-[0.85em] w-[7.5em] rounded-[4px] bg-white/85" />
      </h3>

      {/* face-off */}
      <div aria-hidden className="relative z-0 my-6 flex flex-1 items-end justify-between px-2">
        <div
          className="absolute inset-x-0 bottom-3 h-px"
          style={{ backgroundImage: "linear-gradient(90deg, transparent, rgba(255,255,255,0.18) 20%, rgba(255,255,255,0.18) 80%, transparent)" }}
        />
        <img src="/robots/cut/spider.png" alt="" className="h-[112px] w-auto opacity-25" style={{ filter: `${silhouette} blur(1.5px)` }} />
        <span className="mx-3 mb-12 h-[3px] flex-1 animate-pulse rounded-full bg-gradient-to-r from-wb-orange/10 via-wb-orange to-wb-orange/10 shadow-[0_0_14px_2px_rgba(255,107,53,0.55)]" />
        <img
          src="/robots/cut/gripper.png"
          alt=""
          className="h-[112px] w-auto -scale-x-100 opacity-25"
          style={{ filter: `${silhouette} blur(1.5px)` }}
        />
      </div>

      <div className="relative z-10 space-y-1.5 border-t border-white/10 pt-5">
        <p className="font-brand text-[19px] font-bold leading-snug" style={{ letterSpacing: "-0.03em" }}>
          Your robot has only ever met the floor.
        </p>
        <p className="text-[15px] text-white/70">Soon, it meets your friend's. Build it well. You'll find out why.</p>
      </div>
      <a
        href="https://discord.gg/cgmQqgQbH"
        target="_blank"
        rel="noopener noreferrer"
        className="relative z-10 mt-6 inline-flex h-11 w-fit items-center rounded-[12px] border border-white/20 px-4 text-[14px] font-semibold text-white transition-colors hover:border-wb-orange hover:text-wb-orange"
      >
        Get news on Discord
      </a>
    </article>
  );
}
