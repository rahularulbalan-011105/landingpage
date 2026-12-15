import { createFileRoute, Link } from "@tanstack/react-router";
import { WorkshopBar } from "@/components/dashboard2/WorkshopBar";
import { Footer } from "@/components/landing/Footer";
import { ARTICLES, articleDate, readingMinutes, type Article } from "@/data/learn";
import { formatUpdateDate } from "@/data/updates";
import { publicPageHead } from "@/lib/seo";
import { listSeoPages, type SeoPageSummary } from "@/lib/seo-pages";

/** /learn: every article, newest first. The articles live in src/data/learn.ts. */
export const Route = createFileRoute("/learn/")({
  // Pages the SEO system published. A hand-written article with the same address wins.
  loader: async (): Promise<SeoPageSummary[]> =>
    (await listSeoPages()).filter((p) => !ARTICLES.some((a) => a.slug === p.slug)),
  head: () =>
    publicPageHead({
      path: "/learn",
      title: "Learn robotics: guides and projects | Constructa",
      description:
        "Simple guides to building, wiring and coding robots. Learn how sensors, motors and Arduino code work, then try it in your browser.",
    }),
  component: LearnPage,
});

function LearnPage() {
  const published = Route.useLoaderData();
  return (
    <div className="min-h-[100dvh] bg-wb-canvas font-ui text-wb-ink">
      <div lang="en">
        <WorkshopBar active="learn" />
        <main className="mx-auto max-w-[1180px] px-5 pb-28 pt-28 sm:px-8 sm:pt-36">
          <h1
            className="max-w-[14em] font-brand font-bold"
            style={{
              fontSize: "clamp(34px, 4.6vw, 60px)",
              lineHeight: 1.05,
              letterSpacing: "-0.045em",
              textWrap: "balance",
            }}
          >
            Learn to build robots.
          </h1>
          <p className="mt-5 max-w-[36em] text-[16.5px] leading-[1.6] text-wb-ink-2">
            Short guides to designing, wiring and coding robots. Read one, then try it yourself in
            your browser.
          </p>

          <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {published.map((p) => (
              <SeoCard key={p.slug} page={p} />
            ))}
            {ARTICLES.map((a) => (
              <ArticleCard key={a.slug} article={a} />
            ))}
          </div>
        </main>
      </div>
      <Footer />
    </div>
  );
}

function ArticleCard({ article: a }: { article: Article }) {
  return (
    <Link
      to="/learn/$slug"
      params={{ slug: a.slug }}
      className="group flex flex-col overflow-hidden rounded-[18px] border border-wb-line bg-white transition-shadow hover:shadow-[0_18px_40px_-22px_rgba(28,36,33,0.45)]"
    >
      <span className="flex h-52 items-center justify-center bg-wb-bench p-6">
        <img
          src={a.cover}
          alt=""
          className="max-h-40 max-w-full object-contain mix-blend-multiply transition-transform duration-300 group-hover:scale-[1.04] motion-reduce:transition-none"
        />
      </span>
      <span className="flex flex-1 flex-col p-5">
        <span className="text-[12.5px] font-semibold text-wb-orange">{a.category}</span>
        <h2
          className="mt-2 font-brand text-[19px] font-bold leading-[1.25]"
          style={{ letterSpacing: "-0.03em" }}
        >
          {a.title}
        </h2>
        <span className="mt-2.5 text-[15px] leading-relaxed text-wb-ink-2">{a.description}</span>
        <span className="mt-auto pt-4 text-[13px] text-wb-ink-3">
          {formatUpdateDate(articleDate(a))} · {readingMinutes(a)} min read
        </span>
      </span>
    </Link>
  );
}

/** A page published by the SEO system: no cover picture, so a text card. */
function SeoCard({ page: p }: { page: SeoPageSummary }) {
  return (
    <Link
      to="/learn/$slug"
      params={{ slug: p.slug }}
      className="group flex flex-col overflow-hidden rounded-[18px] border border-wb-line bg-white p-5 transition-shadow hover:shadow-[0_18px_40px_-22px_rgba(28,36,33,0.45)]"
    >
      <span className="text-[12.5px] font-semibold text-wb-orange">Guide</span>
      <h2
        className="mt-2 font-brand text-[19px] font-bold leading-[1.25]"
        style={{ letterSpacing: "-0.03em" }}
      >
        {p.title}
      </h2>
      <span className="mt-2.5 text-[15px] leading-relaxed text-wb-ink-2">{p.meta_description}</span>
      <span className="mt-auto pt-4 text-[13px] text-wb-ink-3">
        {formatUpdateDate(p.updated_at.slice(0, 10))}
      </span>
    </Link>
  );
}
