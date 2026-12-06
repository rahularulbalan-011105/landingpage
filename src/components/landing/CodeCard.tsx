import { Play } from "lucide-react";
import { STORY, seg } from "./CarStoryStage";

// The sketch that "uploads" in the code step, written the way the editor's C++ tab shows it.
const SKETCH = `// ===== IR SENSORS =====
int leftIR  = A0;
int midIR   = A1;
int rightIR = A2;

// HIGH = on the black line
void loop() {
  if (digitalRead(leftIR)) turnLeft();
  else if (digitalRead(rightIR))
    turnRight();
  else if (digitalRead(midIR))
    forward();
}`;
const SKETCH_LINES = SKETCH.split("\n").length;

/** CODE step: the editor's C++ Coding view — dark sketch, line numbers, the green Run bar. */
export function CodeCard({ p, cardRef }: { p: number; cardRef?: React.Ref<HTMLDivElement> }) {
  const typed = Math.floor(SKETCH.length * seg(p, STORY.code.type[0], STORY.code.type[1]));
  const up = seg(p, STORY.code.upload[0], STORY.code.upload[1]);
  const running = p >= STORY.code.upload[1];
  const lines = SKETCH.slice(0, typed).split("\n");

  const status = running ? "Running" : up > 0 ? "Uploading" : typed < SKETCH.length && typed > 0 ? "Editing" : "Idle";

  return (
    <div
      ref={cardRef}
      className="w-[380px] overflow-hidden rounded-[18px] border border-wb-line bg-white shadow-[0_18px_40px_-18px_rgba(28,36,33,0.3)]"
    >
      <div className="flex items-center gap-2 px-3.5 py-2.5">
        <span className="text-[13.5px] font-bold text-wb-ink">C++ Coding</span>
        <span className="text-[11px] text-wb-ink-3">Arduino sketch</span>
        <span className="ml-auto inline-flex items-center gap-1.5 text-[11.5px] text-wb-ink-2">
          <span
            className={[
              "h-2 w-2 rounded-full",
              running ? "bg-[#22B35E]" : up > 0 ? "animate-pulse bg-wb-orange" : "bg-[#C5CCD3]",
            ].join(" ")}
          />
          {status}
        </span>
      </div>
      <div className="flex gap-1.5 px-3.5 pb-2.5">
        {["Block Coding", "C++ Coding"].map((t) => (
          <span
            key={t}
            className={[
              "rounded-full px-3 py-1 text-[12px] font-semibold",
              t === "C++ Coding" ? "bg-wb-orange text-white" : "bg-[#EEF1F5] text-wb-ink",
            ].join(" ")}
          >
            {t}
          </span>
        ))}
      </div>

      <div className="flex h-[262px] overflow-hidden bg-[#030617] py-2.5 font-key text-[12px] leading-[1.6]">
        <div className="w-9 shrink-0 select-none pr-2 text-right font-key text-[#4B5874]">
          {Array.from({ length: SKETCH_LINES }, (_, i) => (
            <div key={i} className={i < lines.length ? "" : "opacity-0"}>
              {i + 1}
            </div>
          ))}
        </div>
        <pre className="min-w-0 flex-1 overflow-hidden pl-2 pr-3 font-key text-[12px] leading-[1.6] text-[#7EE2A0]">
          {lines.map((ln, i) => (
            <div key={i} className="whitespace-pre">
              {ln || " "}
              {i === lines.length - 1 && !running && (
                <span className="inline-block h-[1.05em] w-[7px] translate-y-[2px] animate-pulse bg-[#7EE2A0]" />
              )}
            </div>
          ))}
        </pre>
      </div>

      <div className="p-2.5">
        <div className="relative flex h-10 items-center justify-center gap-2 overflow-hidden rounded-[8px] bg-[#177A3C] text-[13.5px] font-semibold text-white">
          {up > 0 && !running && (
            <span className="absolute inset-y-0 left-0 bg-[#22A653]" style={{ width: `${Math.round(up * 100)}%` }} />
          )}
          <span className="relative inline-flex items-center gap-2">
            <Play className="h-3.5 w-3.5 fill-current" />
            {running ? "Running on Arduino UNO" : up > 0 ? `Uploading… ${Math.round(up * 100)}%` : "Run"}
          </span>
        </div>
      </div>
    </div>
  );
}
