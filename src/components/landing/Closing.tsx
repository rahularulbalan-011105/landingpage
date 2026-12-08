import { TrialLink } from "./TrialLink";

/** The last thing on the page: one orange band with the way in. */
export function Closing() {
  return (
    <section id="start" className="bg-wb-orange font-ui text-white">
      <div className="mx-auto flex max-w-[1320px] flex-col items-start justify-between gap-6 px-5 py-10 sm:px-8 sm:py-14 md:flex-row md:items-center">
        <div>
          <h2
            className="font-brand font-bold"
            style={{ fontSize: "clamp(28px, 3.4vw, 48px)", lineHeight: 1.1, letterSpacing: "-0.04em" }}
          >
            Try building one
          </h2>
          <p className="mt-2 text-[16px] font-medium sm:text-[18px]">
            It's free to try and opens in your browser. Use a laptop or desktop computer.
          </p>
        </div>
        <TrialLink className="wb-btn h-14 shrink-0 bg-white px-8 text-[17px] text-wb-ink hover:bg-wb-bench">Try it free</TrialLink>
      </div>
    </section>
  );
}
