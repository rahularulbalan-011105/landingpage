import { createServerFn } from "@tanstack/react-start";

/**
 * Pages written and published by the SEO system. It publishes by saving a row in its own database;
 * this site only READS them (the `published_pages` view, public by design). No deploy per page.
 *
 * Server settings (Vercel > Project > Settings > Environment Variables):
 *   SEO_SUPABASE_URL        the SEO database address
 *   SEO_SUPABASE_ANON_KEY   its public read key
 * If they are missing, /learn simply shows the articles in src/data/learn.ts and nothing breaks.
 *
 * The SEO system takes a page down when its address returns 404. So a 404 must only ever mean
 * "this page does not exist": when the database can't be reached, the page fails with an error
 * (5xx) instead, and the system leaves it alone.
 */
export type SeoPage = {
  slug: string;
  title: string;
  meta_description: string;
  body_md: string;
  /** Each item is one JSON-LD object, already as text and safe to put in a <script> tag. */
  schema_jsonld: string[];
  published_at: string;
  updated_at: string;
};

/** A page in a list: everything but the text. */
export type SeoPageSummary = Omit<SeoPage, "body_md" | "schema_jsonld">;

const SUMMARY_COLUMNS = "slug,title,meta_description,published_at,updated_at";
const COLUMNS = `${SUMMARY_COLUMNS},body_md,schema_jsonld`;

/** Give up on the database after this long, so a slow one can't hang the site. */
const TIMEOUT_MS = 5000;

/** The only structured data a page may carry. Anything else (reviews, ratings…) is dropped. */
const ALLOWED_TYPES = new Set([
  "Article",
  "BlogPosting",
  "TechArticle",
  "FAQPage",
  "BreadcrumbList",
  "HowTo",
]);

const isConfigured = () =>
  !!process.env.SEO_SUPABASE_URL?.trim() && !!process.env.SEO_SUPABASE_ANON_KEY?.trim();

/** Rows from the `published_pages` view. Throws if the database can't be reached. */
async function rest<T>(query: string): Promise<T[]> {
  const base = process.env.SEO_SUPABASE_URL!.trim().replace(/\/$/, "");
  const key = process.env.SEO_SUPABASE_ANON_KEY!.trim();
  const res = await fetch(`${base}/rest/v1/published_pages?${query}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return (await res.json()) as T[];
}

/**
 * JSON-LD as text for a <script> tag. The text goes into the page as raw HTML, so "<" is escaped:
 * otherwise a value containing "</script>" would end the tag and run whatever follows it.
 */
function safeJsonLd(items: unknown): string[] {
  return (Array.isArray(items) ? items : [])
    .filter((x): x is Record<string, unknown> => !!x && typeof x === "object")
    .filter((x) => ALLOWED_TYPES.has(String(x["@type"])))
    .map((x) => JSON.stringify(x).replace(/</g, "\\u003c"));
}

/**
 * Every published page, newest first, for lists and the sitemap. A list can live without them,
 * so when the database can't be reached this logs it and returns none.
 */
export async function fetchSeoPages(): Promise<SeoPageSummary[]> {
  if (!isConfigured()) return [];
  try {
    return await rest<SeoPageSummary>(`select=${SUMMARY_COLUMNS}&order=published_at.desc`);
  } catch (error) {
    console.error("[seo-pages] could not read published pages", error);
    return [];
  }
}

export const listSeoPages = createServerFn({ method: "GET" }).handler(() => fetchSeoPages());

/**
 * One page by its slug, or null if there is no such page (→ 404). Throws when the database can't
 * be reached (→ error page, 5xx), so a database outage never looks like a removed page.
 */
export const getSeoPage = createServerFn({ method: "GET" })
  .validator((slug: string) => slug)
  .handler(async ({ data: slug }): Promise<SeoPage | null> => {
    if (!isConfigured() || !/^[a-z0-9-]{1,120}$/.test(slug)) return null;
    const rows = await rest<Omit<SeoPage, "schema_jsonld"> & { schema_jsonld: unknown }>(
      `select=${COLUMNS}&slug=eq.${slug}&limit=1`,
    );
    const row = rows[0];
    return row ? { ...row, schema_jsonld: safeJsonLd(row.schema_jsonld) } : null;
  });
