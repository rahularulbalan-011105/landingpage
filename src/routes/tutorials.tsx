import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Play, Youtube } from "lucide-react";
import { WorkshopBar } from "@/components/dashboard2/WorkshopBar";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import tutorials from "@/data/tutorials.json";
import { publicPageHead } from "@/lib/seo";

type Tutorial = {
  id: string;
  title: string;
  level?: string;
  description: string;
  /** Text of the link to the home page. */
  cta: string;
  /** The /learn guide on the same topic, when there is one. */
  guide?: { slug: string; title: string };
};

/**
 * Video tutorials — public, like the community page. The list is hardcoded in
 * src/data/tutorials.json; to add a video, append its YouTube id, title,
 * description and cta there (plus a guide, if /learn has one on the topic).
 * Thumbnails come straight from YouTube's image CDN and videos play in a modal
 * through the privacy-enhanced embed, so everything stays client-side.
 */
export const Route = createFileRoute("/tutorials")({
  head: () =>
    publicPageHead({
      path: "/tutorials",
      title: "Tutorials | Constructa",
      description: "Video tutorials for building robots with Constructa.",
    }),
  component: TutorialsPage,
});

function TutorialsPage() {
  const [playing, setPlaying] = useState<Tutorial | null>(null);
  const videos: Tutorial[] = tutorials.videos;

  return (
    <div className="relative min-h-[100dvh] overflow-hidden bg-white font-ui text-wb-ink">
      <div aria-hidden className="pointer-events-none fixed inset-x-0 bottom-0 h-[60vh] opacity-60">
        <div className="wb-floor" />
      </div>

      <WorkshopBar active="tutorials" />

      <main className="relative mx-auto max-w-[920px] px-4 pb-24 pt-28 sm:px-8 sm:pt-32">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <h1 className="font-brand text-[26px] font-bold sm:text-[32px]" style={{ letterSpacing: "-0.045em" }}>
            Tutorials
          </h1>
          <a
            href={tutorials.channelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-[13.5px] font-semibold text-wb-ink-2 hover:text-wb-ink"
          >
            <Youtube className="h-4 w-4 text-[#FF0000]" /> More on YouTube
          </a>
        </div>

        <p className="mt-3 max-w-[640px] text-[15px] leading-relaxed text-wb-ink-2">
          Watch real robots being built in Constructa, from the first 3D part to a working simulation. Pick a video,
          follow along in your browser and make the robot your own.
        </p>

        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {videos.map((v) => (
            <article
              key={v.id}
              className="flex flex-col overflow-hidden rounded-[14px] border border-wb-line bg-white transition-shadow hover:shadow-[0_18px_40px_-22px_rgba(28,36,33,0.45)]"
            >
              <button
                type="button"
                onClick={() => setPlaying(v)}
                aria-label={`Play video: ${v.title}`}
                className="group block w-full"
              >
                <span className="relative block aspect-video bg-wb-bench">
                  <img
                    src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`}
                    alt=""
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/20">
                    <span className="flex h-14 w-14 items-center justify-center rounded-full bg-wb-orange text-white shadow-lg transition-transform group-hover:scale-110">
                      <Play className="ml-0.5 h-6 w-6" fill="currentColor" />
                    </span>
                  </span>
                </span>
              </button>
              <div className="flex flex-1 flex-col items-start p-4">
                {v.level && (
                  <span className="mb-1.5 inline-block rounded-full bg-wb-bench px-2 py-0.5 text-[11.5px] font-semibold text-wb-ink-2">
                    {v.level}
                  </span>
                )}
                <h2 className="text-[15px] font-semibold leading-snug text-wb-ink">{v.title}</h2>
                <p className="mt-2 text-[14px] leading-relaxed text-wb-ink-2">{v.description}</p>
                <div className="mt-auto flex flex-col items-start gap-1.5 pt-3 text-[14px] font-semibold">
                  {v.guide && (
                    <Link
                      to="/learn/$slug"
                      params={{ slug: v.guide.slug }}
                      className="text-wb-ink underline underline-offset-4 hover:text-wb-orange"
                    >
                      Read the guide: {v.guide.title}
                    </Link>
                  )}
                  <Link to="/" className="text-wb-ink underline underline-offset-4 hover:text-wb-orange">
                    {v.cta}
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </main>

      <Dialog open={!!playing} onOpenChange={(o) => !o && setPlaying(null)}>
        <DialogContent className="max-w-[min(960px,calc(100vw-2rem))] gap-3 p-3 sm:p-4">
          <DialogTitle className="pr-8 text-[15px] font-semibold leading-snug">{playing?.title}</DialogTitle>
          {playing && (
            <div className="aspect-video w-full overflow-hidden rounded-[10px] bg-black">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${playing.id}?autoplay=1&rel=0`}
                title={playing.title}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                referrerPolicy="strict-origin-when-cross-origin"
                allowFullScreen
                className="h-full w-full"
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
