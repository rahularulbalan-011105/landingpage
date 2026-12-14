/**
 * Google tag (gtag.js): Google Ads conversions + GA4 — landing-site side.
 * ----------------------------------------------------------------------------
 * Sends conversions TO Google Ads so it can optimise bidding for sign-ups. It
 * does not read anything back: spend / clicks / impressions reach our ads
 * dashboard through a Google Ads Script (see Imaginarium docs/ADS-SETUP.md).
 *
 * Loaded on the client after mount (SSR-safe, no hydration mismatch). Google
 * prefers the tag in <head>, but injecting it on mount works the same for
 * conversion measurement and keeps it out of the server render.
 */

const ADS_ID = "AW-18546217723";

/**
 * GA4 web stream ID ("G-…") of property 399096934: GA4 → Admin → Data streams.
 * Emptying it turns GA4 off, and takes the tag out of the server HTML (GTAG_SRC)
 * and Google Analytics out of the privacy policy. The editor has the same setting
 * in Imaginarium src/utils/ga4.js.
 *
 * In the stream's Enhanced measurement settings, turn OFF "Page changes based on
 * browser history events": trackPageView below already reports every page.
 */
export const GA4_ID: string = "G-9GRZ2C2Z4L";

/** The tag for the server HTML, once GA4 is on. */
export const GTAG_SRC = GA4_ID ? `https://www.googletagmanager.com/gtag/js?id=${GA4_ID}` : null;

// "Send to" of the Sign-up conversion action: Google Ads → Goals → Conversions →
// the action → Tag setup → "Install the tag yourself" → the
// `send_to: 'AW-…/LABEL'` value. Until it is filled in, no conversion is sent.
const SIGNUP_SEND_TO = "AW-18546217723/PtWcCJCgrbEdEPulw4tF";

type Gtag = (...args: unknown[]) => void;
type GtagWindow = Window & { dataLayer?: unknown[]; gtag?: Gtag };

const isBrowser = () => typeof window !== "undefined";

/** GA4 counts the live site only, not localhost or preview deployments. */
const ga4On = () => !!GA4_ID && window.location.hostname === "constructa-page.atumx.in";

/**
 * The address without private parts: reset links carry a token and an email in
 * the query, and share links carry a token in the path. Campaign tags are kept.
 */
function publicLocation(): string {
  const { origin, pathname, search } = window.location;
  const kept = [...new URLSearchParams(search)].filter(([k]) => /^(utm_\w+|gclid|gbraid|wbraid)$/.test(k));
  const query = new URLSearchParams(kept).toString();
  return origin + pathname.replace(/^\/(share|project)\/.+/, "/$1") + (query ? `?${query}` : "");
}

let lastPage: string | null = null;

/** Report the current page to GA4, once per visit to it. Call on load and after every navigation. */
export function trackPageView(): void {
  if (!isBrowser() || !ga4On() || lastPage === window.location.pathname) return;
  lastPage = window.location.pathname;
  (window as GtagWindow).gtag?.("event", "page_view", { send_to: GA4_ID, page_location: publicLocation() });
}

/** Load gtag.js once and configure the Ads account (and GA4, when set). Call on client mount. */
export function initGoogleAds(): void {
  if (!isBrowser()) return;
  const w = window as GtagWindow;
  if (w.gtag) return;
  w.dataLayer = w.dataLayer || [];
  // gtag must push the `arguments` object itself, not an array copy.
  w.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    w.dataLayer!.push(arguments);
  };
  w.gtag("js", new Date());
  w.gtag("config", ADS_ID);
  if (GA4_ID) {
    if (ga4On()) w.gtag("config", GA4_ID, { send_page_view: false, page_location: publicLocation() });
    return; // the script tag is already in the server HTML
  }
  const s = document.createElement("script");
  s.async = true;
  s.src = `https://www.googletagmanager.com/gtag/js?id=${ADS_ID}`;
  document.head.appendChild(s);
}

/** Report a new account to Google Ads as a Sign-up conversion. */
export function reportSignupConversion(): void {
  if (!isBrowser() || !SIGNUP_SEND_TO) return;
  (window as GtagWindow).gtag?.("event", "conversion", { send_to: SIGNUP_SEND_TO });
}
