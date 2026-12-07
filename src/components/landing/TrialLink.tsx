import { useEffect, useState, type AnchorHTMLAttributes } from "react";
import { EDITOR_ORIGIN } from "@/lib/editorOrigin";

// Direct link into the editor. ?app=1 tells the app to skip its landing gate,
// so visitors can try Constructa without signing up first. Same editor build as
// dashboard projects and share links (VITE_EDITOR_ORIGIN).
export const TRIAL_URL = `${EDITOR_ORIGIN}/?app=1`;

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

/**
 * The editor link for a starter robot: ?preset=<file> makes the editor open that
 * robot (its parts, wiring, code and joints) instead of an empty project. The
 * slug is the preset's file name in the editor (public/presets/<file>.json,
 * listed in src/utils/presets.js); unknown slugs are ignored by the editor.
 */
export function presetUrl(preset: string, base = TRIAL_URL): string {
  return `${base}&preset=${encodeURIComponent(preset)}`;
}

// Forward the UTM/ref params that brought the visitor to the landing page on to
// the app, inferring utm_source from the referrer when there isn't one.
function trialUrlWithUtm(preset?: string): string {
  const base = preset ? presetUrl(preset) : TRIAL_URL;
  try {
    const p = new URLSearchParams(window.location.search);
    const out = new URLSearchParams();
    for (const k of [
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "utm_term",
      "utm_content",
      "ref",
    ]) {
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
    return fwd ? `${base}&${fwd}` : base;
  } catch {
    return base;
  }
}

type TrialLinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  /** Open this starter robot in the editor (preset file slug), not an empty project. */
  preset?: string;
};

/** The "Try it free" link, used by every primary button on the landing page. */
export function TrialLink({ children, preset, ...props }: TrialLinkProps) {
  const [href, setHref] = useState(() => (preset ? presetUrl(preset) : TRIAL_URL));
  useEffect(() => setHref(trialUrlWithUtm(preset)), [preset]);
  return (
    <a {...props} href={href}>
      {children}
    </a>
  );
}
