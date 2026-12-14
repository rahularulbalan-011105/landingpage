import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { ChevronDown, LogOut, MessageCircle, Plus } from "lucide-react";
import logo from "@/assets/constructa-logo.webp";
import { useAuth, displayName } from "@/lib/auth";
import { createProject } from "@/lib/projects";

const TABS = [
  { id: "robots", to: "/dashboard", label: "My robots" },
  { id: "community", to: "/community", label: "Community" },
  { id: "tutorials", to: "/tutorials", label: "Tutorials" },
  { id: "learn", to: "/learn", label: "Learn" },
  { id: "updates", to: "/updates", label: "What's new" },
] as const;

/** Create an empty robot and open it. */
export function useNewRobot() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => createProject(),
    onSuccess: (p) => {
      qc.invalidateQueries({ queryKey: ["projects"] });
      navigate({ to: "/project/$id", params: { id: p.id } });
    },
    onError: () => toast.error("Couldn't create the project. Please try again."),
  });
}

/**
 * The one floating navbar for My robots, Community, Tutorials, Learn and What's new.
 * All but the first are public, so signed out it offers Log in / Sign up on the right.
 */
export function WorkshopBar({ active }: { active: (typeof TABS)[number]["id"] }) {
  const { user, loading } = useAuth();
  const tabs = useRef<HTMLElement>(null);

  // On a phone the tabs scroll sideways: start with the current one in view.
  useEffect(() => {
    const current = tabs.current?.querySelector<HTMLElement>("[aria-current]");
    if (tabs.current && current) tabs.current.scrollLeft = current.offsetLeft - tabs.current.offsetLeft;
  }, [active, loading]);

  return (
    <div className="fixed inset-x-0 top-4 z-40 flex justify-center px-3">
      <div className="flex max-w-full items-center gap-1 rounded-full border border-wb-line bg-white/95 p-1.5 shadow-[0_12px_30px_-16px_rgba(28,36,33,0.4)] backdrop-blur">
        <Link to="/" aria-label="Constructa home" className="shrink-0 px-2">
          <img src={logo} alt="" className="h-7 w-auto" />
        </Link>
        <span className="mx-1 h-5 w-px shrink-0 bg-wb-line" />
        <nav
          ref={tabs}
          aria-label="Workshop"
          className="flex min-w-0 items-center gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          {TABS.map((t) => (
            <Link
              key={t.id}
              to={t.to}
              aria-current={t.id === active ? "page" : undefined}
              className={`whitespace-nowrap rounded-full px-3 py-1.5 text-[13.5px] font-semibold transition-colors ${
                t.id === active ? "bg-wb-ink text-white" : "text-wb-ink-2 hover:text-wb-ink"
              }`}
            >
              {t.label}
            </Link>
          ))}
        </nav>
        <span className="mx-1 h-5 w-px shrink-0 bg-wb-line" />
        {user ? (
          <AccountControls name={displayName(user)} />
        ) : (
          // Hidden, not absent, until we know who is here: the bar doesn't jump.
          <div className={`flex shrink-0 items-center gap-1 ${loading ? "invisible" : ""}`}>
            <Link to="/login" className="whitespace-nowrap rounded-full px-3 py-1.5 text-[13.5px] font-semibold text-wb-ink-2 transition-colors hover:text-wb-ink">
              Log in
            </Link>
            <Link to="/signup" className="inline-flex h-8 items-center whitespace-nowrap rounded-full bg-wb-orange px-3 text-[13px] font-semibold text-white hover:brightness-105">
              Sign up
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}

function AccountControls({ name }: { name: string }) {
  const navigate = useNavigate();
  const { signOut } = useAuth();
  const newRobot = useNewRobot();
  const [menu, setMenu] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!menu) return;
    const close = (e: MouseEvent) => !ref.current?.contains(e.target as Node) && setMenu(false);
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [menu]);

  return (
    <div className="flex shrink-0 items-center gap-1">
      <button
        type="button"
        onClick={() => newRobot.mutate()}
        disabled={newRobot.isPending}
        aria-label="New robot"
        className="inline-flex h-8 items-center gap-1.5 whitespace-nowrap rounded-full bg-wb-orange px-2.5 text-[13px] font-semibold text-white hover:brightness-105 disabled:opacity-60 sm:px-3"
      >
        <Plus className="h-4 w-4" strokeWidth={2.5} />
        <span className="hidden sm:inline">New robot</span>
      </button>
      <div ref={ref} className="relative">
        <button
          type="button"
          aria-label="Account"
          aria-expanded={menu}
          onClick={() => setMenu((m) => !m)}
          className="flex h-8 items-center gap-0.5 rounded-full pl-0.5 pr-1 hover:bg-wb-bench"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-wb-bench text-[11px] font-bold text-wb-ink">{name.slice(0, 2).toUpperCase()}</span>
          <ChevronDown className="h-3 w-3 text-wb-ink-3" />
        </button>
        {menu && (
          <div className="absolute right-0 top-11 w-56 rounded-[14px] border border-wb-line bg-white p-1.5 shadow-[0_18px_40px_-18px_rgba(28,36,33,0.35)]">
            <p className="px-3 pb-2 pt-1.5 text-[13px] font-semibold">{name}</p>
            <a href="https://discord.gg/DN3TVdf3V" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 rounded-[9px] px-3 py-2 text-[13.5px] text-wb-ink-2 hover:bg-wb-bench">
              <MessageCircle className="h-4 w-4" /> Discord community
            </a>
            <div className="my-1 h-px bg-wb-line" />
            <button
              type="button"
              onClick={() => void signOut().then(() => navigate({ to: "/" }))}
              className="flex w-full items-center gap-2.5 rounded-[9px] px-3 py-2 text-[13.5px] text-wb-ink-2 hover:bg-wb-bench"
            >
              <LogOut className="h-4 w-4" /> Log out
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
