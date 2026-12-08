import { createFileRoute } from "@tanstack/react-router";
import { Nav } from "@/components/landing/Nav";
import { HeroVideo } from "@/components/landing/HeroVideo";
import { Parts } from "@/components/landing/Parts";
import { RobotGallery } from "@/components/landing/RobotGallery";
import { Faq } from "@/components/landing/Faq";
import { Footer } from "@/components/landing/Footer";

const TITLE = "Constructa | Robot builder and simulator";
const DESCRIPTION =
  "Design, wire, code and simulate robots in your browser. No hardware needed. Free to try.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { property: "og:url", content: "/" },
      { name: "twitter:title", content: TITLE },
      { name: "twitter:description", content: DESCRIPTION },
    ],
    links: [{ rel: "canonical", href: "/" }],
  }),
  component: Index,
});

function Index() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <Nav />
      <main>
        <HeroVideo />
        <Parts />
        <RobotGallery />
        <Faq />
      </main>
      <Footer />
    </div>
  );
}
