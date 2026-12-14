import { createFileRoute } from "@tanstack/react-router";
import { ARTICLES, articleDate } from "@/data/learn";
import { UPDATES } from "@/data/updates";
import { listCommunity } from "@/lib/projects";
import { SITE_URL } from "@/lib/seo";

const day = (iso: string) => iso.slice(0, 10);
const newest = (dates: string[]) => dates.sort().at(-1);

/**
 * /sitemap.xml: every public page. /updates, /community and /learn work out
 * their own dates; for the others, change `lastmod` when the page's content really changes
 * (search engines ignore dates that turn out to be wrong).
 */
async function publicPages(): Promise<{ path: string; lastmod?: string }[]> {
  // The sitemap must still load if the database doesn't: /community then has no date.
  const builds = await listCommunity().catch((error) => {
    console.error("[sitemap] community date unavailable", error);
    return [];
  });
  return [
    { path: "/", lastmod: "2026-12-14" },
    { path: "/tutorials", lastmod: "2026-12-14" },
    {
      path: "/community",
      lastmod: newest(builds.flatMap((b) => (b.published_at ? [day(b.published_at)] : []))),
    },
    { path: "/updates", lastmod: newest(UPDATES.filter((u) => !u.upcoming).map((u) => u.date)) },
    { path: "/learn", lastmod: newest(ARTICLES.map(articleDate)) },
    ...ARTICLES.map((a) => ({ path: `/learn/${a.slug}`, lastmod: articleDate(a) })),
    { path: "/privacy", lastmod: "2026-12-14" },
  ];
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const urls = (await publicPages()).map(
          ({ path, lastmod }) =>
            `  <url><loc>${SITE_URL}${path}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ""}</url>`,
        );
        const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join("\n")}
</urlset>
`;
        return new Response(xml, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=0, s-maxage=3600",
          },
        });
      },
    },
  },
});
