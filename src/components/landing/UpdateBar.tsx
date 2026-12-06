import { useEffect, useState } from "react";
import { ArrowRight, Settings, X } from "lucide-react";

/**
 * To announce something new, edit these lines. Give each announcement a new `id`
 * so it shows again to people who closed the previous one. Set it to null to hide the bar.
 */
const UPDATE: { id: string; text: string; link: string; href: string } | null = {
  id: "sensor-test-fields",
  text: "Test fields for your sensor robots",
  link: "See what's new",
  href: "https://discord.gg/cgmQqgQbH",
};

const HEIGHT = 44;
const KEY = "constructa_update_closed";

/** A thin news strip above the header. It folds away once the visitor starts scrolling. */
export function UpdateBar({ scrolled }: { scrolled: boolean }) {
  const [closed, setClosed] = useState(false);

  useEffect(() => {
    try {
      setClosed(localStorage.getItem(KEY) === UPDATE?.id);
    } catch {
      /* storage blocked: just show the bar */
    }
  }, []);

  const open = !!UPDATE && !closed && !scrolled;

  // lets the page below make room while the bar is showing
  useEffect(() => {
    const root = document.documentElement.style;
    root.setProperty("--update-bar", `${open ? HEIGHT : 0}px`);
    return () => {
      root.removeProperty("--update-bar");
    };
  }, [open]);

  if (!UPDATE || closed) return null;

  const close = () => {
    setClosed(true);
    try {
      localStorage.setItem(KEY, UPDATE.id);
    } catch {
      /* not remembered, which is fine */
    }
  };

  return (
    <div
      className={["overflow-hidden bg-wb-bench transition-[height,visibility] duration-300", open ? "visible border-b border-wb-line" : "invisible"].join(" ")}
      style={{ height: open ? HEIGHT : 0 }}
    >
      <div className="relative flex h-[44px] items-center justify-center gap-2.5 px-12 text-[13px] sm:gap-3 sm:text-[14.5px]">
        <Settings aria-hidden className="hidden h-[18px] w-[18px] shrink-0 fill-[#F5C518] text-wb-ink sm:block" strokeWidth={1.6} />
        <span className="font-key text-[11px] font-semibold uppercase tracking-[0.14em] text-wb-ink-3 sm:text-[12px]">New</span>
        <span className="truncate font-semibold text-wb-ink">{UPDATE.text}</span>
        <a
          href={UPDATE.href}
          target="_blank"
          rel="noopener noreferrer"
          className="group inline-flex shrink-0 items-center gap-1.5 font-semibold text-wb-orange hover:underline"
        >
          <span className="hidden sm:inline">{UPDATE.link}</span>
          <ArrowRight aria-label={UPDATE.link} className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </a>
        <button
          type="button"
          onClick={close}
          aria-label="Close this update"
          className="absolute right-3 flex h-8 w-8 items-center justify-center rounded-full text-wb-ink-2 transition-colors hover:bg-white hover:text-wb-ink sm:right-6"
        >
          <X className="h-[18px] w-[18px]" />
        </button>
      </div>
    </div>
  );
}
