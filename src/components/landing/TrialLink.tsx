import { useEffect, useState, type AnchorHTMLAttributes } from "react";

// Direct link into the editor. ?app=1 tells the app to skip its landing gate,
// so visitors can try Constructa without signing up first.
export const TRIAL_URL = "https://constructa.atumx.in/?app=1";

// Map a referrer host to a source name (same buckets the app uses), so a visit
// with no utm_source still gets attributed to the site that sent it.
function inferSource(ref: string): string | null {
  try {
    if (!ref) return null;
    const h = new URL(ref).hostname.toLowerCase();
    if (h.includes("constructa") || h.includes("atumx")) return null; // our own domains
    if (h.includes("instagram")) return "instagram";
    if (h.includes("youtube") || h.includes("youtu.be")) return "youtube";
    if (h.includes("whatsapp") || h.includes("wa.me")) return "whatsapp";
    if (h.includes("facebook") || h.startsWith("fb.") || h.includes("fb.me")) return "facebook";
    if (h.includes("linkedin")) return "linkedin";
    if (h.includes("twitter") || h.includes("x.com") || h === "t.co") return "twitter";
    if (h.includes("reddit")) return "reddit";
    if (h.includes("google")) return "google";
    if (h.includes("t.me") || h.includes("telegram")) return "telegram";
    return h;
  } catch {
    return null;
  }
}

// Forward the UTM/ref params that brought the visitor to the landing page on to
// the app, inferring utm_source from the referrer when there isn't one.
function trialUrlWithUtm(): string {
  try {
    const p = new URLSearchParams(window.location.search);
    const out = new URLSearchParams();
    for (const k of ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "ref"]) {
      const v = p.get(k);
      if (v) out.set(k, v);
    }
    if (!out.get("utm_source")) {
      const inferred = inferSource(document.referrer);
      if (inferred) {
        out.set("utm_source", inferred);
        if (!out.get("utm_medium")) out.set("utm_medium", "referral");
      }
    }
    const fwd = out.toString();
    return fwd ? `${TRIAL_URL}&${fwd}` : TRIAL_URL;
  } catch {
    return TRIAL_URL;
  }
}

/** The "Try it free" link, used by every primary button on the landing page. */
export function TrialLink({ children, ...props }: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">) {
  const [href, setHref] = useState(TRIAL_URL);
  useEffect(() => setHref(trialUrlWithUtm()), []);
  return (
    <a {...props} href={href}>
      {children}
    </a>
  );
}
