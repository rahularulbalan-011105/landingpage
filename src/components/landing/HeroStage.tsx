import { useCallback, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { CarStoryStage, STORY } from "./CarStoryStage";
import { EditorRail, EditorStatusBar, EditorTopBar, ElecPanel, QuickToolsPanel } from "./EditorChrome";
import { CodeCard } from "./CodeCard";

/**
 * One fixed-size picture of the whole editor scene: the robot, the editor's own
 * toolbars and the panel for the step in progress. It is only used to film the hero
 * video (see tools/hero-video), never shown to visitors.
 */
export const FRAME = { width: 1120, height: 700 } as const;

const ss = (x: number, a: number, b: number) => {
  const k = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

export type FrameApi = { render: (dt: number, p: number) => Promise<void> };

export function HeroStage({ onReady }: { onReady: (api: FrameApi) => void }) {
  const [p, setP] = useState(0);
  const progressRef = useRef(0);
  const codeCardRef = useRef<HTMLDivElement>(null);

  const onFrameApi = useCallback(
    (stage: { advance: (dt: number, p: number) => void }) => {
      onReady({
        render: async (dt, value) => {
          flushSync(() => setP(value)); // the panels first,
          await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
          stage.advance(dt, value); // then the 3D scene, which reads where the panels ended up
        },
      });
    },
    [onReady],
  );

  const [toCode, toWire] = [STORY.stepAt[2], STORY.stepAt[1]];
  const fade = (i: number) =>
    i === 0 ? 1 - ss(p, toWire - 0.012, toWire + 0.012) : i === 1 ? ss(p, toWire - 0.012, toWire + 0.012) * (1 - ss(p, toCode - 0.012, toCode + 0.012)) : ss(p, toCode - 0.012, toCode + 0.012);
  const active = p >= toCode ? 2 : p >= toWire ? 1 : 0;

  return (
    <div
      id="hero-frame"
      className="group is-visible relative overflow-hidden bg-[#f0f4f2] font-ui text-wb-ink"
      style={{ width: FRAME.width, height: FRAME.height }}
    >
      <CarStoryStage progressRef={progressRef} sourceRef={codeCardRef} className="absolute inset-0" onFrameApi={onFrameApi} />
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: "linear-gradient(90deg, rgba(240,244,242,0.9) 0%, rgba(240,244,242,0.8) 24%, rgba(240,244,242,0) 40%)" }}
      />

      <div className="absolute left-[30px] top-1/2 -translate-y-1/2 scale-[0.84] origin-left">
        <div className="relative h-[560px] w-[390px]">
          <div className="absolute left-0 top-1/2 -translate-y-1/2" style={{ opacity: fade(0) }}>
            <QuickToolsPanel p={p} />
          </div>
          <div className="absolute left-0 top-1/2 -translate-y-1/2" style={{ opacity: fade(1) }}>
            <ElecPanel p={p} />
          </div>
          <div className="absolute left-0 top-1/2 -translate-y-1/2" style={{ opacity: fade(2) }}>
            <CodeCard p={p} cardRef={codeCardRef} />
          </div>
        </div>
      </div>

      <div className="absolute inset-x-0 top-[18px] flex justify-center">
        <EditorTopBar p={p} />
      </div>
      <div className="absolute right-4 top-1/2 -translate-y-1/2">
        <EditorRail active={active} p={p} onPick={() => {}} onSimulate={() => {}} />
      </div>
      <div className="absolute inset-x-0 bottom-0">
        <EditorStatusBar p={p} />
      </div>
    </div>
  );
}
