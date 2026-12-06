import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { TrialLink } from "./TrialLink";
import { HERO_VIDEO } from "./heroChapters";

/**
 * The first screen: what Constructa is, and a short film of four robots made in it
 * (see tools/hero-video). It is a normal video, so it plays smoothly on any computer.
 */

const STEPS = [
  { n: "01", title: "Robot dog", body: "12 servos. It walks and wags its tail.", state: "Built in Constructa", at: HERO_VIDEO.dog },
  { n: "02", title: "Mars rover", body: "Mecanum wheels, a robot arm and a distance sensor.", state: "Built in Constructa", at: HERO_VIDEO.rover },
  { n: "03", title: "Solarvision rover", body: "A screen face and two arms that carry a ball.", state: "Built in Constructa", at: HERO_VIDEO.solarvision },
  { n: "04", title: "Humanoid robot", body: "18 servos and an IMU. It walks and waves.", state: "Built in Constructa", at: HERO_VIDEO.humanoid },
];

const BIG = "/hero/hero.mp4";
const SMALL = "/hero/hero-small.mp4";
const POSTER = "/hero/hero-poster.jpg";

export function HeroVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const [active, setActive] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [src, setSrc] = useState(BIG);
  const want = useRef<(x: boolean) => void>(() => {});

  // a smaller file for phones and narrow windows
  useEffect(() => {
    if (window.matchMedia("(max-width: 900px)").matches) setSrc(SMALL);
  }, []);

  useEffect(() => {
    const v = video.current;
    if (!v) return;
    let onScreen = true;
    let wanted = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sync = () => {
      if (wanted && onScreen && !document.hidden) void v.play().catch(() => {});
      else v.pause();
    };
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      sync();
    }, { threshold: 0.25 });
    const track = () => {
      const t = v.currentTime;
      const i = STEPS.reduce((now, s, n) => (t >= s.at ? n : now), 0);
      setActive(t >= HERO_VIDEO.dogAgain ? 0 : i); // the loop ends by opening the dog again
    };
    const on = () => setPlaying(true);
    const off = () => setPlaying(false);
    io.observe(v);
    document.addEventListener("visibilitychange", sync);
    v.addEventListener("timeupdate", track);
    v.addEventListener("playing", on);
    v.addEventListener("pause", off);
    want.current = (x) => {
      wanted = x;
      sync();
    };
    sync();
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", sync);
      v.removeEventListener("timeupdate", track);
      v.removeEventListener("playing", on);
      v.removeEventListener("pause", off);
    };
  }, [src]);

  const goTo = (i: number) => {
    const v = video.current;
    if (!v) return;
    v.currentTime = STEPS[i].at + 0.55; // just after it has opened
    setActive(i);
    want.current(true);
  };

  return (
    <section
      id="top"
      className="bg-wb-canvas font-ui text-wb-ink lg:flex lg:min-h-[max(560px,100svh)] lg:items-center lg:pt-[calc(76px+var(--update-bar,0px))] lg:transition-[padding] lg:duration-300"
    >
      <div className="mx-auto grid w-full max-w-[1320px] items-center gap-8 px-5 pb-10 pt-[calc(76px+var(--update-bar,0px)+24px)] sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-10 lg:py-6">
        <div>
          <h1
            className="font-brand font-bold text-wb-ink"
            style={{ fontSize: "clamp(30px, min(3.1vw, 7vh), 52px)", lineHeight: 1.1, letterSpacing: "-0.045em" }}
          >
            Build robots
            <br />
            <span className="text-wb-orange">in your browser</span>
          </h1>
          <p
            className="mt-5 max-w-[26em] text-wb-ink-2"
            style={{ fontSize: "clamp(16px, min(1.3vw, 2.6vh), 20px)", lineHeight: 1.5, textWrap: "pretty" }}
          >
            Design the body, wire the electronics, write the code and run it. Nothing to buy and nothing to install.
          </p>
          <TrialLink className="wb-btn wb-btn-primary mt-7 h-14 px-8 text-[17px]">Try it free</TrialLink>

          <p className="mt-8 hidden text-[13px] font-semibold uppercase tracking-wider text-wb-ink-3 lg:block">Made in Constructa</p>
          <ol className="mt-2 hidden max-w-[30em] border-t border-wb-line pt-3 lg:block">
            {STEPS.map((s, i) => (
              <li key={s.n}>
                <button
                  type="button"
                  onClick={() => goTo(i)}
                  aria-current={active === i}
                  className="group flex w-full items-start gap-4 rounded-[12px] px-2 py-1.5 text-left transition-colors hover:bg-white"
                >
                  <span className={["mt-0.5 font-key text-[12px] transition-colors", active === i ? "text-wb-orange" : "text-wb-ink-3"].join(" ")}>{s.n}</span>
                  <span className="min-w-0">
                    <span className={["block text-[16px] font-bold transition-colors", active === i ? "text-wb-ink" : "text-wb-ink-3 group-hover:text-wb-ink-2"].join(" ")}>{s.title}</span>
                    <span
                      className={["grid transition-[grid-template-rows,opacity] duration-300 ease-out", active === i ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"].join(" ")}
                    >
                      <span className="overflow-hidden">
                        <span className="block pt-1 text-[14.5px] leading-relaxed text-wb-ink-2">{s.body}</span>
                      </span>
                    </span>
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>

        {/* the film */}
        <div className="relative justify-self-end overflow-hidden rounded-[22px] border border-wb-line bg-white shadow-[0_30px_60px_-30px_rgba(28,36,33,0.35)] lg:w-[min(100%,calc((100svh-76px-var(--update-bar,0px)-72px)*1.7067))]">
          <video
            key={src}
            ref={video}
            src={src}
            poster={POSTER}
            muted
            loop
            playsInline
            preload="auto"
            aria-label="Four robots made in Constructa: a robot dog, a Mars rover, a Solarvision rover and a humanoid robot"
            className="block aspect-[1536/900] w-full bg-white object-cover"
          />
          <p className="pointer-events-none absolute bottom-3 right-3 flex items-center gap-2 rounded-full border border-wb-line bg-white px-3.5 py-1.5 text-[12.5px] font-bold text-wb-ink shadow-sm">
            <span className={["h-2 w-2 rounded-full", STEPS[active].state.startsWith("Running") ? "bg-[#2FBF71]" : "bg-wb-orange"].join(" ")} />
            {STEPS[active].title}
            <span className="hidden font-medium text-wb-ink-3 sm:inline">{STEPS[active].state}</span>
          </p>
          <button
            type="button"
            onClick={() => want.current(!playing)}
            aria-label={playing ? "Pause the video" : "Play the video"}
            className="absolute bottom-3 left-3 flex h-9 w-9 items-center justify-center rounded-full border border-wb-line bg-white text-wb-ink shadow-sm transition-colors hover:text-wb-orange"
          >
            {playing ? <Pause className="h-4 w-4 fill-current" /> : <Play className="h-4 w-4 translate-x-[1px] fill-current" />}
          </button>
        </div>

        {/* steps for narrow screens, under the video */}
        <ol className="grid gap-2 lg:hidden">
          {STEPS.map((s, i) => (
            <li key={s.n}>
              <button
                type="button"
                onClick={() => goTo(i)}
                className={["flex w-full items-start gap-3 rounded-[14px] border px-4 py-3 text-left transition-colors", active === i ? "border-wb-orange bg-white" : "border-wb-line bg-white/60"].join(" ")}
              >
                <span className={["mt-0.5 font-key text-[12px]", active === i ? "text-wb-orange" : "text-wb-ink-3"].join(" ")}>{s.n}</span>
                <span>
                  <span className="block text-[15px] font-bold">{s.title}</span>
                  <span className="mt-0.5 block text-[13.5px] leading-snug text-wb-ink-2">{s.body}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

