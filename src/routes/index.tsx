import { createFileRoute } from "@tanstack/react-router";
import { Nav } from "@/components/landing/Nav";
import { HeroVideo } from "@/components/landing/HeroVideo";
import { Parts } from "@/components/landing/Parts";
import { RobotGallery } from "@/components/landing/RobotGallery";
import { Faq } from "@/components/landing/Faq";
import { Footer } from "@/components/landing/Footer";
import { FAQ } from "@/data/faq";
import { SITE_URL, publicPageHead } from "@/lib/seo";

const TITLE = "Constructa | Robot builder and simulator";
const DESCRIPTION =
  "Design, wire, code and simulate robots in your browser. No hardware needed. Free to try.";

/** Tells Google and AI tools what Constructa is, who makes it, and the FAQ shown below. */
const STRUCTURED_DATA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": "https://atumx.in/#organization",
      name: "AtumX",
      url: "https://atumx.in",
    },
    {
      "@type": "SoftwareApplication",
      name: "Constructa",
      url: `${SITE_URL}/`,
      description: DESCRIPTION,
      image: `${SITE_URL}/og-image.png`,
      applicationCategory: "EducationalApplication",
      operatingSystem: "Web browser",
      offers: { "@type": "Offer", price: "0", priceCurrency: "INR" },
      publisher: { "@id": "https://atumx.in/#organization" },
    },
    {
      "@type": "FAQPage",
      mainEntity: FAQ.map(({ q, a }) => ({
        "@type": "Question",
        name: q,
        acceptedAnswer: { "@type": "Answer", text: a },
      })),
    },
  ],
};

export const Route = createFileRoute("/")({
  head: () => ({
    ...publicPageHead({ path: "/", title: TITLE, description: DESCRIPTION }),
    scripts: [{ type: "application/ld+json", children: JSON.stringify(STRUCTURED_DATA) }],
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
