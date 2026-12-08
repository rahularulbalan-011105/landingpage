import { useReveal } from "@/hooks/use-reveal";

// Cut out from the editor's own 3D parts library. `width` keeps big boards looking
// bigger than small sensors, and `tilt` makes them sit like parts put down by hand.
// Dot colours match the groups in the editor.
const GROUP = { board: "#3B82F6", sensor: "#14B8A6", motor: "#22C55E", driver: "#EF4444" } as const;

const PARTS: { name: string; does: string; image: string; group: keyof typeof GROUP; width: string; tilt: number }[] = [
  { name: "Arduino Uno", does: "Runs your code", image: "/parts/arduino.webp", group: "board", width: "w-[82%]", tilt: -5 },
  { name: "Ultrasonic sensor", does: "Measures distance", image: "/parts/ultrasonic.webp", group: "sensor", width: "w-[72%]", tilt: 4 },
  { name: "SG90 servo", does: "Turns to an angle", image: "/parts/servo.webp", group: "motor", width: "w-[70%]", tilt: -4 },
  { name: "L298N driver", does: "Powers two motors", image: "/parts/driver.webp", group: "driver", width: "w-[78%]", tilt: 3 },
  { name: "BO motor", does: "Spins a wheel", image: "/parts/motor.webp", group: "motor", width: "w-[70%]", tilt: 5 },
  { name: "IR sensor", does: "Sees lines and obstacles", image: "/parts/ir.webp", group: "sensor", width: "w-[40%]", tilt: 14 },
  { name: "ESP32", does: "Another board for your code", image: "/parts/esp32.webp", group: "board", width: "w-[84%]", tilt: -3 },
  { name: "DHT11 sensor", does: "Reads heat and humidity", image: "/parts/dht11.webp", group: "sensor", width: "w-[48%]", tilt: -9 },
];

export function Parts() {
  const head = useReveal<HTMLDivElement>();
  const bench = useReveal<HTMLUListElement>(0.2);
  return (
    // on wide screens the whole section is exactly one screen below the header
    <section
      id="parts"
      className="scroll-mt-[76px] border-t border-wb-line bg-white py-12 font-ui text-wb-ink lg:flex lg:h-[max(540px,calc(100svh-76px))] lg:flex-col lg:py-[min(3.2vh,40px)]"
    >
      <div className="mx-auto w-full max-w-[1320px] px-5 sm:px-8 lg:flex lg:min-h-0 lg:flex-1 lg:flex-col">
        <div ref={head} className="reveal text-center">
          <h2
            className="font-brand font-bold text-wb-ink"
            style={{ fontSize: "clamp(28px, min(3.4vw, 5.6vh), 48px)", lineHeight: 1.1, letterSpacing: "-0.04em" }}
          >
            Real parts, <span className="text-wb-orange">ready to use</span>
          </h2>
          <p className="mx-auto mt-2 max-w-[52em] text-[15px] leading-relaxed text-wb-ink-2 sm:text-[16px]">
            Click a part and it's added to your robot. There are also OLED screens, LEDs, buzzers and more.
          </p>
        </div>

        {/* the workbench: one table with the parts laid out on it */}
        <div className="relative mt-6 overflow-hidden rounded-[32px] border border-[#F3DACB] bg-[#FFF9F5] shadow-[0_40px_70px_-40px_rgba(120,60,20,0.35),inset_0_1px_0_rgba(255,255,255,0.9)] lg:mt-[min(2.6vh,28px)] lg:min-h-0 lg:flex-1">
          {/* a soft light from above, and a fine grid that fades toward the edges */}
          <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: "radial-gradient(ellipse 70% 60% at 50% 38%, rgba(255,255,255,0.95), rgba(255,255,255,0) 70%)" }} />
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              backgroundImage: "linear-gradient(rgba(240,170,130,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(240,170,130,0.16) 1px, transparent 1px)",
              backgroundSize: "44px 44px",
              backgroundPosition: "center",
              WebkitMaskImage: "radial-gradient(ellipse 80% 75% at 50% 50%, #000 40%, transparent 100%)",
              maskImage: "radial-gradient(ellipse 80% 75% at 50% 50%, #000 40%, transparent 100%)",
            }}
          />
          <ul
            ref={bench}
            className="group/bench relative grid grid-cols-2 gap-y-4 px-2 py-6 sm:px-6 lg:h-full lg:grid-cols-4 lg:grid-rows-2 lg:gap-y-2 lg:py-3"
          >
            {PARTS.map((part, i) => (
              <li
                key={part.name}
                className="translate-y-[-28px] opacity-0 transition-[opacity,transform] duration-700 ease-out group-[.is-visible]/bench:translate-y-0 group-[.is-visible]/bench:opacity-100 motion-reduce:translate-y-0 motion-reduce:opacity-100 motion-reduce:transition-none lg:min-h-0"
                style={{ transitionDelay: `${i * 90}ms` }}
              >
                <figure className="group flex h-full flex-col items-center">
                  <div className="relative aspect-[4/3] w-full lg:aspect-auto lg:min-h-0 lg:flex-1">
                    <div className="absolute inset-0 flex items-center justify-center">
                      {/* the part's contact shadow on the table */}
                      <span aria-hidden className="absolute bottom-[8%] h-[8%] w-[52%] rounded-[50%] bg-[rgba(90,50,25,0.22)] blur-[10px] transition-opacity duration-300 group-hover:opacity-60" />
                      <img
                        src={part.image}
                        alt={part.name}
                        loading="lazy"
                        className={`${part.width} relative h-[84%] object-contain drop-shadow-[0_10px_8px_rgba(60,35,20,0.18)] transition-transform duration-300 ease-out [transform:rotate(var(--tilt))] group-hover:[transform:translateY(-8px)_rotate(0deg)_scale(1.06)] motion-reduce:transition-none`}
                        style={{ "--tilt": `${part.tilt}deg` } as React.CSSProperties}
                      />
                    </div>
                  </div>
                  <figcaption className="mx-2 rounded-full border border-white bg-white/90 px-4 py-1.5 text-center shadow-[0_10px_22px_-12px_rgba(60,35,20,0.4)] ring-1 ring-[#F3DACB] backdrop-blur transition-colors duration-300 group-hover:ring-wb-orange">
                    <span className="flex items-center justify-center gap-2 text-[13.5px] font-bold sm:text-[14.5px]">
                      <span aria-hidden className="h-2 w-2 shrink-0 rounded-full" style={{ background: GROUP[part.group] }} />
                      {part.name}
                    </span>
                    <span className="block text-[12px] leading-snug text-wb-ink-2 sm:text-[12.5px]">{part.does}</span>
                  </figcaption>
                </figure>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
