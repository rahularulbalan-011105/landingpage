import { createFileRoute, redirect } from "@tanstack/react-router";
import { HeroStage, type FrameApi } from "@/components/landing/HeroStage";

/**
 * Internal page used to film the hero video (tools/hero-video/render.py). It only
 * exists while developing; the live site sends visitors to the home page instead.
 */
export const Route = createFileRoute("/hero-render")({
  beforeLoad: () => {
    if (!import.meta.env.DEV) throw redirect({ to: "/" });
  },
  component: HeroRender,
});

function HeroRender() {
  const onReady = (api: FrameApi) => {
    (window as unknown as { __hero?: FrameApi }).__hero = api;
  };
  return (
    <div className="bg-white">
      {/* still frames only: no fades or pulses, so every frame is exactly reproducible */}
      <style>{`#hero-frame *{transition:none!important;animation:none!important}`}</style>
      <HeroStage onReady={onReady} />
    </div>
  );
}
