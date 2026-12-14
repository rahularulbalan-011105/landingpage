/** The live address. Canonicals, og:url and the sitemap must be absolute. */
export const SITE_URL = "https://constructa-page.atumx.in";

/**
 * Title, description, social tags and canonical for a public page. The canonical
 * never carries a query, so /community?highlight=… counts as /community.
 */
export function publicPageHead(page: { path: string; title: string; description: string }) {
  const url = SITE_URL + page.path;
  return {
    meta: [
      { title: page.title },
      { name: "description", content: page.description },
      { property: "og:title", content: page.title },
      { property: "og:description", content: page.description },
      { property: "og:url", content: url },
      { name: "twitter:title", content: page.title },
      { name: "twitter:description", content: page.description },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}

/** For account and private-link pages: keep them out of search results. */
export const NOINDEX = { name: "robots", content: "noindex, follow" };
