import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useMemo, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { WorkshopBar } from "@/components/dashboard2/WorkshopBar";
import { useAuth } from "@/lib/auth";
import {
  CommunityList,
  isUntitled,
  type CommunityAction,
  type CommunityRobot,
} from "@/components/dashboard2/community-ui";
import {
  listCommunity,
  listMyLikes,
  getProject,
  likeProject,
  unlikeProject,
  forkProject,
} from "@/lib/projects";
import { openWorkspace } from "@/lib/workspace";
import { publicPageHead } from "@/lib/seo";

/**
 * The community gallery — PUBLIC on purpose.
 *
 * Browsing and opening a build read-only needs no account: the `projects` RLS
 * policy "Anyone reads public projects" already grants anon SELECT on published
 * rows, so the list and the read-only editor both work signed out.
 *
 * Signing up is asked for only where it is genuinely needed — the two actions
 * that write something owned by you: Reuse (copies the build into YOUR robots)
 * and Like. Both bounce to /signup carrying a redirect back here, and Reuse
 * carries the project id so the copy finishes by itself once the account exists.
 */
export const Route = createFileRoute("/community")({
  head: () =>
    publicPageHead({
      path: "/community",
      title: "Community builds | Constructa",
      description:
        "Robots built and shared by the Constructa community. Open any build in your browser — no account needed.",
    }),
  validateSearch: (search: Record<string, unknown>): { open?: string; highlight?: string; reuse?: string } => ({
    open: typeof search.open === "string" ? search.open : undefined,
    highlight: typeof search.highlight === "string" ? search.highlight : undefined,
    reuse: typeof search.reuse === "string" ? search.reuse : undefined,
  }),
  // Load the list before rendering so it is in the server HTML, where search
  // engines can read it. If that fails the page still opens and the query below
  // tries again in the browser. `now` keeps "2 days ago" identical on both sides.
  loader: async ({ context }) => {
    const builds = await context.queryClient
      .ensureQueryData({ queryKey: ["community"], queryFn: listCommunity })
      .catch(() => undefined);
    return { builds, now: Date.now() };
  },
  component: Community,
});

const MINUTE = 60_000;

function minutesSince(iso: string | null, now: number): number {
  if (!iso) return Number.MAX_SAFE_INTEGER;
  return Math.max(0, Math.floor((now - new Date(iso).getTime()) / MINUTE));
}

/** "just now" - "22 hours ago" - "4 days ago" - "1 month ago" */
function ago(iso: string | null, now: number): string {
  if (!iso) return "—";
  const mins = minutesSince(iso, now);
  if (mins < 1) return "just now";
  const steps: [number, string][] = [
    [60, "hour"],
    [24, "day"],
    [30, "month"],
    [12, "year"],
  ];
  let value = mins;
  let unit = "minute";
  for (const [size, next] of steps) {
    if (value < size) break;
    value = Math.floor(value / size);
    unit = next;
  }
  return `${value} ${unit}${value === 1 ? "" : "s"} ago`;
}

async function copyLink(url: string, ok: string) {
  try {
    await navigator.clipboard.writeText(url);
    toast.success(ok);
  } catch {
    toast.message("Copy this link", { description: url, duration: 12_000 });
  }
}

function Community() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { user, loading } = useAuth();
  const { reuse, open, highlight } = Route.useSearch();

  // A shared link (?open=<id>, or the older ?highlight=<id>) goes straight into
  // the robot, read-only — the person who got the link wants that robot, not the
  // list. The param is dropped first (replace) so Back from the editor lands on
  // the plain list instead of bouncing into the robot again.
  const sharedId = open ?? highlight;
  const openedShared = useRef(false);
  useEffect(() => {
    if (!sharedId || openedShared.current) return;
    openedShared.current = true;
    navigate({ to: "/community", replace: true });
    void openWorkspace(sharedId, { readOnly: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sharedId]);

  const { builds, now } = Route.useLoaderData();
  const { data: community, isError } = useQuery({
    queryKey: ["community"],
    queryFn: listCommunity,
    initialData: builds,
    initialDataUpdatedAt: now,
  });

  // Likes are per-account, so only ask for them when there is an account. An
  // anon read of project_likes comes back empty, which renders every heart
  // hollow — not wrong, but there is no reason to spend the request.
  const { data: likes } = useQuery({
    queryKey: ["likes"],
    queryFn: listMyLikes,
    enabled: !!user,
  });

  useEffect(() => {
    if (isError) toast.error("Couldn't load the community. Check your connection and refresh.");
  }, [isError]);

  const refresh = () => {
    qc.invalidateQueries({ queryKey: ["community"] });
    qc.invalidateQueries({ queryKey: ["likes"] });
  };

  const robots: CommunityRobot[] = useMemo(
    () =>
      // Unnamed builds stay off the public list; their maker still sees their own.
      (community ?? []).filter((p) => !isUntitled(p.title) || p.user_id === user?.id).map((p) => ({
        id: p.id,
        title: p.title,
        author: p.author_name || "A builder",
        likes: p.likes_count ?? 0,
        liked: likes?.has(p.id) ?? false,
        publishedAgo: ago(p.published_at, now),
        age: minutesSince(p.published_at, now),
        own: p.user_id === user?.id,
      })),
    [community, likes, user?.id, now],
  );

  const likeMut = useMutation({
    mutationFn: async (id: string) => {
      const liked = likes?.has(id) ?? false;
      await (liked ? unlikeProject(id) : likeProject(id));
    },
    onSuccess: refresh,
    onError: () => toast.error("Couldn't update your like."),
  });

  // The list omits `content`, so load the full project before forking.
  const reuseMut = useMutation({
    mutationFn: async (id: string) => {
      const full = await getProject(id);
      if (!full) throw new Error("missing project");
      return forkProject(full);
    },
    onSuccess: (made) => {
      qc.invalidateQueries({ queryKey: ["projects"] });
      toast.success(`"${made.title}" is now in My robots. Edit it freely — the original stays as it is.`);
      navigate({ to: "/dashboard" });
    },
    onError: () => toast.error("Couldn't copy that robot. Please try again."),
  });

  /** Send a signed-out visitor to sign-up, remembering what they were trying to do. */
  const askToSignUp = (why: string, forReuse?: string) => {
    toast.message(why, { description: "It only takes a moment, and it is free." });
    navigate({
      to: "/signup",
      search: { redirect: "/community", ...(forReuse ? { reuse: forReuse } : {}) },
    });
  };

  // Back from sign-up with ?reuse=<id>: finish the copy they originally asked
  // for. The ref stops a re-render (or a refetch) forking twice, and the param
  // is dropped straight away so a page refresh cannot fork a third time.
  const resumed = useRef(false);
  useEffect(() => {
    if (loading || !user || !reuse || resumed.current) return;
    resumed.current = true;
    navigate({ to: "/community", replace: true });
    reuseMut.mutate(reuse);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loading, user, reuse]);

  const onAction = (id: string, action: CommunityAction) => {
    switch (action) {
      case "view":
        // Read-only viewing is public — no account, no gate.
        return void openWorkspace(id, { readOnly: true });
      case "share": {
        const origin = typeof window !== "undefined" ? window.location.origin : "";
        return void copyLink(`${origin}/community?open=${id}`, "Link copied — share it with anyone");
      }
      case "like":
        if (!user) return askToSignUp("Create a free account to like builds.");
        return likeMut.mutate(id);
      case "reuse":
        if (!user) return askToSignUp("Create a free account to copy this robot into My robots.", id);
        return reuseMut.mutate(id);
    }
  };

  return (
    <div className="relative min-h-[100dvh] overflow-hidden bg-white font-ui text-wb-ink">
      <div aria-hidden className="pointer-events-none fixed inset-x-0 bottom-0 h-[60vh] opacity-60">
        <div className="wb-floor" />
      </div>

      <WorkshopBar active="community" />

      <main className="relative mx-auto max-w-[920px] px-4 pb-24 pt-28 sm:px-8 sm:pt-32">
        <CommunityList robots={robots} onAction={onAction} />
      </main>
    </div>
  );
}
