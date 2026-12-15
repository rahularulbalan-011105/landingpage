import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { WorkshopBar } from "@/components/dashboard2/WorkshopBar";
import { Footer } from "@/components/landing/Footer";
import { TrialLink } from "@/components/landing/TrialLink";
import { ARTICLES, articleDate, readingMinutes, type Article, type Block } from "@/data/learn";
import { formatUpdateDate } from "@/data/updates";
import { Markdown } from "@/components/learn/Markdown";
import { SITE_URL, publicPageHead } from "@/lib/seo";
import { getSeoPage, type SeoPage } from "@/lib/seo-pages";

/**
 * /learn/<slug>: an article from src/data/learn.ts, or else a page the SEO system published
 * (src/lib/seo-pages.ts). Anything else is a real 404.
 */
type LearnData = { article: Article | null; seo: SeoPage | null };

export const Route = createFileRoute("/learn/$slug")({
  loader: async ({ params }): Promise<LearnData> => {
    const article = ARTICLES.find((a) => a.slug === params.slug) ?? null;
    if (article) return { article, seo: null };
    const seo = await getSeoPage({ data: params.slug });
    if (!seo) throw notFound();
    return { article: null, seo };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return {};
    if (loaderData.seo) return seoHead(loaderData.seo);
    const a = loaderData.article!;
    const page = publicPageHead({
      path: `/learn/${a.slug}`,
      title: `${a.title} | Constructa`,
      description: a.description,
    });
    return {
      ...page,
      meta: [...page.meta, { property: "og:type", content: "article" }],
      scripts: [
        {
          type: "application/ld+json",
          children: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Article",
            headline: a.title,
            description: a.description,
            image: SITE_URL + a.cover,
            datePublished: a.date,
            dateModified: articleDate(a),
            mainEntityOfPage: `${SITE_URL}/learn/${a.slug}`,
            author: { "@type": "Organization", name: "AtumX", url: "https://atumx.in" },
            publisher: { "@type": "Organization", name: "AtumX", url: "https://atumx.in" },
          }),
        },
      ],
    };
  },
  component: LearnRoute,
});

function seoHead(p: SeoPage) {
  const page = publicPageHead({
    path: `/learn/${p.slug}`,
    title: p.title,
    description: p.meta_description,
  });
  return {
    ...page,
    meta: [...page.meta, { property: "og:type", content: "article" }],
    scripts: p.schema_jsonld.map((item) => ({ type: "application/ld+json", children: item })),
  };
}

function LearnRoute() {
  const { article, seo } = Route.useLoaderData();
  return seo ? <SeoArticlePage p={seo} /> : <ArticlePage a={article!} />;
}

function SeoArticlePage({ p }: { p: SeoPage }) {
  // The page title is the h1; drop the same heading if the text starts with it.
  const body = p.body_md.replace(/^\s*#\s+.*\n/, "");
  const updated = p.updated_at.slice(0, 10);
  return (
    <div className="min-h-[100dvh] bg-white font-ui text-wb-ink">
      <div lang="en">
        <WorkshopBar active="learn" />
        <main className="mx-auto max-w-[760px] px-5 pb-24 pt-28 sm:px-8 sm:pt-36">
          <article>
            <Link
              to="/learn"
              className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-wb-ink-2 hover:text-wb-ink"
            >
              <ArrowLeft className="h-4 w-4" /> All guides
            </Link>
            <h1
              className="mt-8 font-brand font-bold"
              style={{
                fontSize: "clamp(30px, 4.4vw, 46px)",
                lineHeight: 1.1,
                letterSpacing: "-0.04em",
                textWrap: "balance",
              }}
            >
              {p.title}
            </h1>
            <p className="mt-4 text-[13.5px] text-wb-ink-3">
              By AtumX · <time dateTime={updated}>{formatUpdateDate(updated)}</time>
            </p>
            <Markdown source={body} />
          </article>
          <aside className="mt-14 rounded-[18px] bg-wb-bench p-6 text-center sm:p-9">
            <p className="font-brand text-[24px] font-bold" style={{ letterSpacing: "-0.03em" }}>
              Try it in your browser
            </p>
            <p className="mx-auto mt-2 max-w-[30em] text-[15.5px] leading-relaxed text-wb-ink-2">
              Build, wire, code and run a robot in Constructa. It's free to try on a laptop or
              desktop computer.
            </p>
            <TrialLink className="wb-btn wb-btn-primary mt-5 inline-flex h-11 px-6 text-[15px]">
              Try it free
            </TrialLink>
          </aside>
        </main>
      </div>
      <Footer />
    </div>
  );
}

const anchor = (heading: string) =>
  heading
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function ArticlePage({ a }: { a: Article }) {
  const more = ARTICLES.filter((x) => x.slug !== a.slug).slice(0, 3);
  return (
    <div className="min-h-[100dvh] bg-white font-ui text-wb-ink">
      <div lang="en">
        <WorkshopBar active="learn" />
        <main className="mx-auto max-w-[760px] px-5 pb-24 pt-28 sm:px-8 sm:pt-36">
          <article>
            <Link
              to="/learn"
              className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-wb-ink-2 hover:text-wb-ink"
            >
              <ArrowLeft className="h-4 w-4" /> All guides
            </Link>
            <p className="mt-8 text-[13.5px] font-semibold text-wb-orange">{a.category}</p>
            <h1
              className="mt-2 font-brand font-bold"
              style={{
                fontSize: "clamp(30px, 4.4vw, 46px)",
                lineHeight: 1.1,
                letterSpacing: "-0.04em",
                textWrap: "balance",
              }}
            >
              {a.title}
            </h1>
            <p className="mt-4 text-[18px] leading-[1.6] text-wb-ink-2">{a.description}</p>
            <p className="mt-4 text-[13.5px] text-wb-ink-3">
              By AtumX · <time dateTime={articleDate(a)}>{formatUpdateDate(articleDate(a))}</time> ·{" "}
              {readingMinutes(a)} min read
            </p>

            <div className="mt-8 flex h-64 items-center justify-center rounded-[18px] bg-wb-bench p-6 sm:h-80">
              <img
                src={a.cover}
                alt={a.coverAlt}
                className="max-h-full max-w-full object-contain mix-blend-multiply"
              />
            </div>

            <Blocks blocks={a.intro} />

            <nav
              aria-label="In this guide"
              className="mt-8 rounded-[14px] border border-wb-line p-5"
            >
              <p className="text-[14px] font-bold">In this guide</p>
              <ul className="mt-2 space-y-1.5 text-[15px]">
                {a.sections.map((s) => (
                  <li key={s.heading}>
                    <a
                      href={`#${anchor(s.heading)}`}
                      className="text-wb-ink-2 underline-offset-2 hover:text-wb-orange hover:underline"
                    >
                      {s.heading}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            {a.sections.map((s) => (
              <section key={s.heading} id={anchor(s.heading)} className="mt-11 scroll-mt-24">
                <h2
                  className="font-brand text-[24px] font-bold leading-tight sm:text-[28px]"
                  style={{ letterSpacing: "-0.03em" }}
                >
                  {s.heading}
                </h2>
                <Blocks blocks={s.body} />
              </section>
            ))}
          </article>

          <aside className="mt-14 rounded-[18px] bg-wb-bench p-6 text-center sm:p-9">
            <p className="font-brand text-[24px] font-bold" style={{ letterSpacing: "-0.03em" }}>
              Try it in your browser
            </p>
            <p className="mx-auto mt-2 max-w-[30em] text-[15.5px] leading-relaxed text-wb-ink-2">
              Build, wire, code and run a robot in Constructa. It's free to try on a laptop or
              desktop computer.
            </p>
            <TrialLink className="wb-btn wb-btn-primary mt-5 inline-flex h-11 px-6 text-[15px]">
              Try it free
            </TrialLink>
          </aside>

          {more.length > 0 && (
            <section className="mt-14">
              <h2 className="font-brand text-[20px] font-bold">More guides</h2>
              <ul className="mt-3 divide-y divide-wb-line border-y border-wb-line">
                {more.map((m) => (
                  <li key={m.slug}>
                    <Link
                      to="/learn/$slug"
                      params={{ slug: m.slug }}
                      className="block py-4 text-[16px] font-semibold hover:text-wb-orange"
                    >
                      {m.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </main>
      </div>
      <Footer />
    </div>
  );
}

function Blocks({ blocks }: { blocks: Block[] }) {
  return (
    <div className="mt-4 space-y-4 text-[16.5px] leading-[1.75] text-wb-ink-2">
      {blocks.map((b, i) => (
        <BlockView key={i} block={b} />
      ))}
    </div>
  );
}

function BlockView({ block: b }: { block: Block }) {
  if (typeof b === "string") return <p>{b}</p>;
  if ("list" in b)
    return (
      <ul className="ml-5 list-disc space-y-2">
        {b.list.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ul>
    );
  if ("steps" in b)
    return (
      <ol className="ml-5 list-decimal space-y-2">
        {b.steps.map((t) => (
          <li key={t}>{t}</li>
        ))}
      </ol>
    );
  if ("code" in b)
    return (
      <pre
        tabIndex={0}
        className="overflow-x-auto rounded-[14px] bg-wb-ink p-5 text-[13.5px] leading-[1.65] text-white"
      >
        <code className="font-key">{b.code}</code>
      </pre>
    );
  if ("image" in b)
    return <img src={b.image} alt={b.alt} loading="lazy" className="w-full rounded-[14px]" />;
  return (
    <div className="aspect-video overflow-hidden rounded-[14px] bg-black">
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${b.youtube}?rel=0`}
        title={b.title}
        loading="lazy"
        allow="encrypted-media; picture-in-picture"
        referrerPolicy="strict-origin-when-cross-origin"
        allowFullScreen
        className="h-full w-full"
      />
    </div>
  );
}
