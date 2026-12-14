import { Link } from "@tanstack/react-router";
import { TrialLink } from "./TrialLink";

type Item = { label: string; href?: string; to?: "/login" | "/community" | "/updates" | "/learn"; trial?: true };

const COLUMNS: { title: string; links: Item[] }[] = [
  {
    title: "Constructa",
    links: [
      { label: "Try it free", trial: true },
      { label: "How it works", href: "#top" },
      { label: "Parts", href: "#parts" },
      { label: "Robots", href: "#robots" },
      { label: "FAQ", href: "#faq" },
      { label: "Log in", to: "/login" },
    ],
  },
  {
    title: "Community",
    links: [
      { label: "Community robots", to: "/community" },
      { label: "What's new", to: "/updates" },
      { label: "Discord", href: "https://discord.gg/DN3TVdf3V" },
      { label: "Instagram", href: "https://www.instagram.com/constructa.io/" },
      { label: "YouTube", href: "https://www.youtube.com/@AtumX" },
      { label: "LinkedIn", href: "https://www.linkedin.com/company/atumxofficial" },
    ],
  },
  {
    title: "Read",
    links: [
      { label: "Learn robotics", to: "/learn" },
      { label: "Blog", href: "https://www.atumx.in/blog" },
      { label: "Free robot simulator", href: "https://www.atumx.in/blog/free-robot-simulator-with-real-physics-constructa" },
      {
        label: "Tinkercad alternative for robotics",
        href: "https://www.atumx.in/blog/the-best-tinkercad-alternative-for-robotics-in-2026-that-actually-simulates-movement",
      },
    ],
  },
];

const linkCls = "text-[15px] font-medium text-white transition-opacity hover:opacity-75";

/** The ending: the way in, every link, and the name across the full width. */
export function Footer() {
  return (
    <footer id="start" className="relative scroll-mt-[76px] overflow-hidden bg-wb-orange font-ui text-white">
      {/* on wide screens the whole ending fits in one screen */}
      <div className="mx-auto flex max-w-[1320px] flex-col px-5 sm:px-8 lg:min-h-[calc(100svh-76px)]">
        {/* last call */}
        <div className="flex flex-col items-center py-14 text-center lg:flex-1 lg:justify-center lg:py-[3vh]">
          <h2
            className="font-brand font-bold"
            style={{ fontSize: "clamp(34px, min(5.4vw, 8vh), 80px)", lineHeight: 1.05, letterSpacing: "-0.045em", textWrap: "balance" }}
          >
            Try building one
          </h2>
          <p className="mt-[min(1.6vh,18px)] text-[16px] font-medium leading-relaxed sm:text-[18px]">
            It's free to try and opens in your browser. Use a laptop or desktop computer.
          </p>
          <TrialLink className="wb-btn mt-[min(2.4vh,28px)] h-12 bg-white px-9 text-[16px] text-wb-ink hover:bg-wb-bench">Try it free</TrialLink>
        </div>

        {/* links */}
        <div className="grid grid-cols-2 gap-x-8 gap-y-10 border-t border-white/35 py-10 md:grid-cols-[1.6fr_1fr_1fr_1.3fr] lg:py-[min(3.4vh,40px)]">
          <p className="col-span-2 max-w-[22em] text-[17px] font-semibold leading-relaxed md:col-span-1">
            Constructa is where you build a robot in 3D, wire it, code it and watch it drive, all in your browser.
          </p>
          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <p className="font-brand text-[14px] font-bold">{col.title}</p>
              <ul className="mt-3 space-y-2.5 lg:space-y-[min(0.8vh,10px)]">
                {col.links.map((l) => (
                  <li key={l.label}>
                    {l.trial ? (
                      <TrialLink className={linkCls}>{l.label}</TrialLink>
                    ) : l.to ? (
                      <Link to={l.to} className={linkCls}>
                        {l.label}
                      </Link>
                    ) : (
                      <a
                        href={l.href}
                        className={linkCls}
                        {...(l.href?.startsWith("#") ? {} : { target: "_blank", rel: "noopener noreferrer" })}
                      >
                        {l.label}
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        {/* the name, edge to edge */}
        <svg viewBox="0 0 1000 150" className="mx-auto block w-full lg:w-[min(100%,110vh)] lg:[@media(max-height:680px)]:w-[min(100%,60vh)]" role="img" aria-label="Constructa">
          <text x="0" y="132" textLength="1000" lengthAdjust="spacingAndGlyphs" className="font-brand" fontSize="150" fontWeight="800" fill="#fff">
            Constructa
          </text>
        </svg>

        <p className="border-t border-white/35 py-3 text-center text-[13px]">© 2026 AtumX Innovations Pvt Ltd, Chennai, India · <Link to="/privacy" className="underline underline-offset-2">Privacy</Link></p>
      </div>
    </footer>
  );
}
