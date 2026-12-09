import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Check } from "lucide-react";
import { WorkshopBar } from "@/components/dashboard2/WorkshopBar";
import { Footer } from "@/components/landing/Footer";
import {
  TAG_LABELS,
  UPDATES,
  formatUpdateDate,
  type Update,
  type UpdateTag,
} from "@/data/updates";
import { useReveal } from "@/hooks/use-reveal";
import { ctrack } from "@/lib/landing-tracker";
import { en } from "@/i18n/en";

/**
 * /updates: the Constructa build log. Everything comes from src/data/updates.ts.
 *
 * Layout: a header with live stats, the next release pinned on top, the latest shipped update as a
 * feature card, then every older update on a timeline grouped by month, filterable by tag.
 *
 * English only, whatever language the visitor picked: updates ship often, and translating each one
 * into every language would slow that down. The shared footer still follows the site language.
 */
export const Route = createFileRoute("/updates")({
  head: () => ({
    meta: [
      { title: "What's new | Constructa" },
      {
        name: "description",
        content:
          "The Constructa build log: every new feature and improvement, newest first. Every update ships free, straight to your browser.",
      },
      { property: "og:title", content: "What's new in Constructa" },
      {
        property: "og:description",
        content: "Every new feature and improvement in Constructa, newest first.",
      },
      { property: "og:url", content: "/updates" },
    ],
    links: [{ rel: "canonical", href: "/updates" }],
  }),
  component: UpdatesPage,
});

type Filter = "all" | UpdateTag;
const FILTERS: Filter[] = ["all", "new", "improved", "fixed"];

const monthLabel = (date: string) =>
  new Intl.DateTimeFormat("en", { month: "long", year: "numeric", timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );

function UpdatesPage() {
  const [filter, setFilter] = useState<Filter>("all");

  const upcoming = UPDATES.find((u) => u.upcoming);
  // Shipped entries, newest first by date (the data file's order is not relied on).
  const shipped = useMemo(
    () => UPDATES.filter((u) => !u.upcoming).sort((a, b) => b.date.localeCompare(a.date)),
    [],
  );
  const latest = shipped[0];
  const rest = shipped.slice(1);

  const counts = useMemo(() => {
    const c: Record<Filter, number> = { all: rest.length, new: 0, improved: 0, fixed: 0 };
    rest.forEach((u) => u.tags.forEach((t) => (c[t] += 1)));
    return c;
  }, [rest]);

  const groups = useMemo(() => {
    const visible = rest.filter((u) => filter === "all" || u.tags.includes(filter));
    const map = new Map<string, Update[]>();
    visible.forEach((u) => {
      const key = monthLabel(u.date);
      map.set(key, [...(map.get(key) ?? []), u]);
    });
    return [...map.entries()];
  }, [rest, filter]);

  const since = shipped[shipped.length - 1];

  return (
    <div className="min-h-[100dvh] bg-wb-canvas font-ui text-wb-ink">
      {/* lang="en": the page's own text is English even when <html lang> is another language */}
      <div lang="en">
        <WorkshopBar active="updates" />

        <main className="mx-auto max-w-[1080px] px-5 pb-28 pt-28 sm:px-8 sm:pt-36">
          {/* ───────── header ───────── */}
          <header className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
            <div>
              <p className="font-key text-[12px] uppercase tracking-[0.14em] text-wb-ink-3">
                Build log
              </p>
              <h1
                className="mt-4 max-w-[14em] font-brand font-bold text-wb-ink"
                style={{
                  fontSize: "clamp(34px, 4.6vw, 60px)",
                  lineHeight: 1.05,
                  letterSpacing: "-0.045em",
                  textWrap: "balance",
                }}
              >
                What's new in Constructa.
              </h1>
              <p className="mt-5 max-w-[34em] text-[16.5px] leading-[1.6] text-wb-ink-2">
                New robot parts, test fields and a smoother workshop. Every update ships free,
                straight to your browser.
              </p>
            </div>

            <dl className="grid grid-cols-3 gap-6 border-t border-wb-line pt-6 lg:border-s lg:border-t-0 lg:ps-10 lg:pt-0">
              <Stat label="Updates shipped" value={String(shipped.length)} />
              <Stat label="Latest" value={formatShort(latest.date)} />
              <Stat label="Building since" value={formatShort(since.date)} />
            </dl>
          </header>

          {/* ───────── next release ───────── */}
          {upcoming && (
            <section aria-label="Next release" className="mt-14 sm:mt-16">
              <SectionLabel>Next up</SectionLabel>
              <UpcomingCard entry={upcoming} />
            </section>
          )}

          {/* ───────── latest ───────── */}
          <section aria-label="Latest update" className="mt-14 sm:mt-16">
            <SectionLabel>Latest</SectionLabel>
            <LatestCard entry={latest} />
          </section>

          {/* ───────── earlier ───────── */}
          <section aria-label="Earlier updates" className="mt-16 sm:mt-20">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <SectionLabel noMargin>Earlier</SectionLabel>
              <div role="group" aria-label="Filter updates" className="flex flex-wrap gap-1.5">
                {FILTERS.map((f) => {
                  const active = f === filter;
                  const n = counts[f];
                  if (f !== "all" && n === 0) return null;
                  return (
                    <button
                      key={f}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setFilter(f)}
                      className={[
                        "inline-flex h-8 items-center gap-1.5 rounded-full border px-3 text-[13px] font-semibold transition-colors",
                        active
                          ? "border-wb-ink bg-wb-ink text-white"
                          : "border-wb-line bg-white text-wb-ink-2 hover:border-wb-ink-3",
                      ].join(" ")}
                    >
                      {f === "all" ? "All" : TAG_LABELS[f]}
                      <span className={active ? "text-white/60" : "text-wb-ink-3"}>{n}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="relative mt-10">
              {/* the axis: same green as the editor's axis lines, fading out at the oldest entry */}
              <span
                aria-hidden
                className="absolute bottom-0 start-[5px] top-2 w-px md:start-[180px]"
                style={{
                  background:
                    "linear-gradient(to bottom, var(--wb-axis), var(--wb-grid) 70%, transparent)",
                }}
              />
              {groups.length === 0 && (
                <p className="ps-9 text-[15px] text-wb-ink-3 md:ps-[220px]">
                  Nothing here yet.
                </p>
              )}
              {groups.map(([month, entries]) => (
                <div key={month} className="mb-12 last:mb-0">
                  <h3 className="mb-8 ps-9 font-key text-[12px] uppercase tracking-[0.14em] text-wb-ink-3 md:ps-[220px]">
                    {month}
                  </h3>
                  <ol aria-label={`Updates from ${month}`}>
                    {entries.map((entry) => (
                      <Entry key={entry.id} entry={entry} />
                    ))}
                  </ol>
                </div>
              ))}
            </div>
          </section>
        </main>
      </div>

      <Footer />
    </div>
  );
}

const formatShort = (date: string) =>
  new Intl.DateTimeFormat("en", { month: "short", day: "numeric", timeZone: "UTC" }).format(
    new Date(`${date}T00:00:00Z`),
  );

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-[12px] text-wb-ink-3">{label}</dt>
      <dd
        className="mt-1 font-brand text-[26px] font-bold leading-none text-wb-ink"
        style={{ letterSpacing: "-0.04em" }}
      >
        {value}
      </dd>
    </div>
  );
}

function SectionLabel({ children, noMargin }: { children: string; noMargin?: boolean }) {
  return (
    <h2
      className={`flex items-center gap-3 font-key text-[12px] uppercase tracking-[0.14em] text-wb-ink-3 ${noMargin ? "" : "mb-5"}`}
    >
      {children}
      {!noMargin && <span aria-hidden className="h-px flex-1 bg-wb-line" />}
    </h2>
  );
}

function track(entry: Update) {
  ctrack("cta_click", undefined, { where: "updates_page", update: entry.id });
}

/** The newest shipped update, given room: big title, summary and its highlights as a checklist. */
function LatestCard({ entry }: { entry: Update }) {
  const ref = useReveal<HTMLElement>(0.1);
  return (
    <article
      ref={ref}
      className="reveal wb-panel grid gap-8 rounded-[22px] p-6 ring-2 ring-wb-orange sm:p-9 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]"
    >
      <div>
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0E9] px-2.5 py-0.5 text-[11.5px] font-semibold text-wb-orange">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-wb-orange" />
            Latest
          </span>
          <time dateTime={entry.date} className="font-key text-[12.5px] text-wb-ink-3">
            {formatUpdateDate(entry.date)}
          </time>
          {entry.version && <VersionChip version={entry.version} />}
        </div>
        <h3
          className="mt-4 font-brand font-bold text-wb-ink"
          style={{
            fontSize: "clamp(28px, 3vw, 40px)",
            lineHeight: 1.08,
            letterSpacing: "-0.04em",
            textWrap: "balance",
          }}
        >
          {entry.title}
        </h3>
        <p className="mt-4 max-w-[34em] text-[16px] leading-[1.65] text-wb-ink-2">
          {entry.summary}
        </p>
        <EntryLink entry={entry} className="mt-6 text-wb-orange" />
      </div>

      {entry.highlights && (
        <ul className="space-y-3 self-center rounded-[16px] border border-wb-line bg-white/70 p-5 sm:p-6">
          {entry.highlights.map((h) => (
            <li key={h} className="flex gap-2.5 text-[14.5px] leading-[1.5] text-wb-ink-2">
              <Check className="mt-[3px] h-3.5 w-3.5 shrink-0 text-wb-axis" strokeWidth={3} />
              {h}
            </li>
          ))}
        </ul>
      )}
    </article>
  );
}

function Entry({ entry }: { entry: Update }) {
  const ref = useReveal<HTMLLIElement>(0.1);

  return (
    <li
      ref={ref}
      className="reveal relative ps-9 pb-12 last:pb-0 md:grid md:grid-cols-[180px_minmax(0,1fr)] md:ps-0"
    >
      {/* node on the axis */}
      <span
        aria-hidden
        className="absolute start-[5px] top-[7px] h-3 w-3 -translate-x-1/2 rounded-full bg-wb-axis ring-4 ring-wb-canvas md:start-[180px]"
      />

      <div className="mb-3 flex items-center gap-2 md:mb-0 md:flex-col md:items-start md:gap-1.5 md:pe-8 md:pt-0.5">
        <time dateTime={entry.date} className="font-key text-[12.5px] text-wb-ink-3">
          {formatUpdateDate(entry.date)}
        </time>
        {entry.version && <VersionChip version={entry.version} />}
      </div>

      <article className="md:ps-10">
        <Tags entry={entry} />
        <h3
          className="mt-3 font-brand font-bold text-wb-ink"
          style={{
            fontSize: "clamp(21px, 2vw, 26px)",
            lineHeight: 1.1,
            letterSpacing: "-0.04em",
          }}
        >
          {entry.title}
        </h3>
        <p className="mt-3 max-w-[36em] text-[15.5px] leading-[1.65] text-wb-ink-2">
          {entry.summary}
        </p>
        <EntryLink entry={entry} className="mt-4 text-wb-orange" />
      </article>
    </li>
  );
}

function VersionChip({ version }: { version: string }) {
  return (
    <span className="rounded-[6px] bg-wb-ink px-1.5 py-px font-key text-[11px] font-medium text-white">
      {version}
    </span>
  );
}

/** The next release: the same dark arena card as the homepage teaser. */
function UpcomingCard({ entry }: { entry: Update }) {
  return (
    <article className="relative overflow-hidden rounded-[22px] bg-[#0C100E] p-6 text-white ring-1 ring-white/10 sm:p-9">
      {/* floor grid fading up from the bottom edge */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-2/3"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.09) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.09) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
          maskImage: "linear-gradient(to top, black, transparent)",
          WebkitMaskImage: "linear-gradient(to top, black, transparent)",
        }}
      />
      <div className="relative min-w-0">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 px-2.5 py-0.5 text-[11.5px] font-semibold text-white/85">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
            {en.whatsNew.comingSoon}
          </span>
          {entry.version && (
            <span className="rounded-[6px] bg-white px-1.5 py-px font-key text-[11px] font-medium text-wb-ink">
              {entry.version}
            </span>
          )}
          {entry.month && <span className="font-key text-[12.5px] text-white/55">{entry.month}</span>}
        </div>
        <h3
          className="mt-4 font-brand font-bold"
          style={{
            fontSize: "clamp(30px, 3.4vw, 46px)",
            lineHeight: 1.04,
            letterSpacing: "-0.045em",
          }}
        >
          {entry.title}
        </h3>
        <p className="mt-3 max-w-[34em] text-[15.5px] leading-[1.6] text-white/70">
          {entry.summary}
        </p>
      </div>
      <div className="relative mt-7 border-t border-white/10 pt-6">
        <Link
          to={entry.cta.to}
          hash={entry.cta.hash}
          onClick={() => track(entry)}
          className="inline-flex h-11 items-center gap-2 rounded-[12px] bg-wb-orange px-5 text-[15px] font-semibold text-white transition-[filter] hover:brightness-110"
        >
          {entry.cta.label}
        </Link>
      </div>
    </article>
  );
}

function Tags({ entry }: { entry: Update }) {
  return (
    <ul className="flex flex-wrap gap-1.5">
      {entry.tags.map((tag) => (
        <li
          key={tag}
          className="rounded-full border border-wb-line bg-wb-bench px-2.5 py-0.5 text-[11.5px] font-semibold text-wb-ink-2"
        >
          {TAG_LABELS[tag]}
        </li>
      ))}
    </ul>
  );
}

function EntryLink({ entry, className = "" }: { entry: Update; className?: string }) {
  return (
    <Link
      to={entry.cta.to}
      hash={entry.cta.hash}
      onClick={() => track(entry)}
      className={`group inline-flex items-center gap-1.5 text-[14.5px] font-semibold ${className}`}
    >
      {entry.cta.label}
      <ArrowRight
        aria-hidden
        className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
      />
    </Link>
  );
}
