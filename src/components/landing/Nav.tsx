import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import logo from "@/assets/constructa-logo.png";
import { useAuth } from "@/lib/auth";
import { TrialLink } from "./TrialLink";
import { UpdateBar } from "./UpdateBar";
import { useHasAccount } from "@/hooks/use-has-account";

const LINKS = [
  { href: "#parts", label: "Parts" },
  { href: "#robots", label: "Robots" },
  { href: "#faq", label: "FAQ" },
];

export function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const { user, loading } = useAuth();
  const hasAccount = useHasAccount();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={[
        "fixed top-0 left-0 right-0 z-50 font-ui transition-all duration-300 ease-out-soft",
        scrolled ? "bg-white border-b border-wb-line" : "bg-transparent border-b border-transparent",
      ].join(" ")}
    >
      <UpdateBar scrolled={scrolled} />
      <div className="mx-auto flex h-[76px] max-w-[1320px] items-center justify-between gap-6 px-5 sm:px-8">
        {hasAccount ? (
          <Link to="/dashboard" className="flex items-center gap-2.5" aria-label="My robots">
            <img src={logo} alt="" className="h-[50px] w-auto object-contain" />
          </Link>
        ) : (
          <a href="#top" className="flex items-center gap-2.5" aria-label="Constructa home">
            <img src={logo} alt="" className="h-[50px] w-auto object-contain" />
          </a>
        )}

        <nav aria-label="Primary" className="hidden lg:flex items-center gap-0.5">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="relative inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[15px] font-medium text-wb-ink-2 transition-colors hover:bg-wb-bench hover:text-wb-ink"
            >
              {l.label}
            </a>
          ))}
        </nav>

        {/* Invisible, not absent, until we know who is here: the server HTML keeps the Log in link,
            and signed-in visitors don't see it flash. */}
        <div className={["flex items-center gap-1 sm:gap-3", loading ? "invisible" : ""].join(" ")}>
          {user ? (
            <Link to="/dashboard" className="wb-btn wb-btn-primary h-11 px-5 text-[15px]">
              My robots
            </Link>
          ) : (
            // `hasAccount` = someone has signed in on this browser before. My robots asks them to
            // sign in, then opens the dashboard.
            <>
              {!hasAccount && (
                <Link
                  to="/login"
                  className="whitespace-nowrap rounded-full px-2 py-2 text-[14px] font-semibold text-wb-ink-2 transition-colors hover:text-wb-ink sm:px-3 sm:text-[15px]"
                >
                  Log in
                </Link>
              )}
              <Link
                to={hasAccount ? "/login" : "/signup"}
                className="whitespace-nowrap rounded-full px-2 py-2 text-[14px] font-semibold text-wb-ink-2 transition-colors hover:text-wb-ink sm:px-3 sm:text-[15px]"
              >
                {hasAccount ? "Log in" : "Sign up"}
              </Link>
              {hasAccount ? (
                <Link to="/dashboard" className="wb-btn wb-btn-primary h-11 whitespace-nowrap px-4 text-[15px] sm:px-5">
                  My robots
                </Link>
              ) : (
                <TrialLink className="wb-btn wb-btn-primary h-11 whitespace-nowrap px-4 text-[15px] sm:px-5">Try it free</TrialLink>
              )}
            </>
          )}
        </div>
      </div>
    </header>
  );
}
