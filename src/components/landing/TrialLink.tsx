import { useEffect, useState, type AnchorHTMLAttributes } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Link } from "@tanstack/react-router";
import { useHasAccount } from "@/hooks/use-has-account";
import { EDITOR_ORIGIN } from "@/lib/editorOrigin";
import { ctrack, withEditorHandoff } from "@/lib/landing-tracker";
import { ROBOTS } from "./robots";

// Direct link into the editor. ?app=1 tells the app to skip its landing gate,
// so visitors can try Constructa without signing up first. Same editor build as
// dashboard projects and share links (VITE_EDITOR_ORIGIN).
export const TRIAL_URL = `${EDITOR_ORIGIN}/?app=1`;

/**
 * The editor link for a starter robot: ?preset=<file> makes the editor open that
 * robot (its parts, wiring, code and joints) instead of an empty project. The
 * slug is the preset's file name in the editor (public/presets/<file>.json,
 * listed in src/utils/presets.js); unknown slugs are ignored by the editor.
 */
export function presetUrl(preset: string, base = TRIAL_URL): string {
  return `${base}&preset=${encodeURIComponent(preset)}`;
}

type Props = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href">;

/**
 * Opens one robot in the editor, carrying the visitor id and where they came from.
 * The trial ends by asking for an account, so people who have one go to the dashboard.
 */
export function RobotLink({ children, preset, onClick, ...props }: Props & { preset: string }) {
  const hasAccount = useHasAccount();
  const [href, setHref] = useState(() => presetUrl(preset));
  useEffect(() => setHref(withEditorHandoff(presetUrl(preset))), [preset]);
  if (hasAccount) {
    return (
      <Link {...props} to="/dashboard" onClick={onClick}>
        {children}
      </Link>
    );
  }
  return (
    <a
      {...props}
      href={href}
      onClick={(e) => {
        ctrack("open_editor", undefined, { preset });
        onClick?.(e);
      }}
    >
      {children}
    </a>
  );
}

/**
 * Every "Try it free" button: asks which of the four robots to start with.
 * For people with an account it is "Build now" and opens their dashboard.
 */
export function TrialLink({ children, onClick, ...props }: Props) {
  const hasAccount = useHasAccount();
  const [open, setOpen] = useState(false);
  if (hasAccount) {
    return (
      <Link
        {...props}
        to="/dashboard"
        onClick={(e) => {
          ctrack("cta_click", undefined, { where: "build_now" });
          onClick?.(e);
        }}
      >
        Build now
      </Link>
    );
  }
  return (
    <>
      {/* still a real link, so it works before the page has loaded its scripts */}
      <a
        {...props}
        href={TRIAL_URL}
        aria-haspopup="dialog"
        onClick={(e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey) return;
          e.preventDefault();
          ctrack("cta_click", undefined, { where: "try_free" });
          setOpen(true);
          onClick?.(e);
        }}
      >
        {children}
      </a>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[92dvh] w-[min(920px,94vw)] max-w-none gap-0 overflow-y-auto rounded-[22px] border-wb-line bg-white p-5 font-ui text-wb-ink sm:rounded-[22px] sm:p-7">
          <DialogTitle className="pr-8 font-brand text-[24px] font-bold sm:text-[28px]" style={{ letterSpacing: "-0.04em" }}>
            Pick a robot to try
          </DialogTitle>
          <DialogDescription className="mt-1 text-[15px] text-wb-ink-2">
            It opens ready to run. No account needed. Best on a laptop or desktop computer.
          </DialogDescription>
          <ul className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4">
            {ROBOTS.map((r) => (
              <li key={r.preset}>
                <RobotLink
                  preset={r.preset}
                  className="group flex h-full flex-col overflow-hidden rounded-[16px] border border-wb-line transition-colors hover:border-wb-orange focus-visible:border-wb-orange"
                >
                  <span className="relative block aspect-square">
                    <img src={r.image} alt="" className="absolute inset-0 h-full w-full object-contain p-4 transition-transform duration-300 group-hover:scale-[1.05] motion-reduce:transition-none" />
                  </span>
                  <span className="flex-1 border-t border-wb-line px-3 py-2.5">
                    <span className="block text-[14.5px] font-bold leading-tight">{r.name}</span>
                    <span className="mt-1 block text-[12.5px] leading-snug text-wb-ink-2">{r.about}</span>
                  </span>
                </RobotLink>
              </li>
            ))}
          </ul>
        </DialogContent>
      </Dialog>
    </>
  );
}
