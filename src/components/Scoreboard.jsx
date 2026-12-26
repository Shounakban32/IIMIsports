import { useEffect, useState } from "react";
import { prefersStill, useSeen } from "../motion";

const GLYPHS = "0123456789ABCDEFGHJKLMNPRSTUVXYZ+";

function Flaps({ value, run }) {
  const text = String(value).toUpperCase();
  const [tick, setTick] = useState(0);
  const total = 9 + text.length * 3;

  useEffect(() => {
    if (!run || prefersStill()) return undefined;
    const timer = window.setInterval(() => {
      setTick((t) => {
        if (t >= total) window.clearInterval(timer);
        return Math.min(total, t + 1);
      });
    }, 65);
    return () => window.clearInterval(timer);
  }, [run, total]);

  return (
    <span aria-hidden="true" className="whitespace-nowrap">
      {[...text].map((char, i) => {
        const settled = !run || tick === 0 || tick >= 9 + i * 3;
        return (
          <span key={i} className={`flap ${settled ? "" : "is-turning"}`}>
            {settled ? char : GLYPHS[(tick * 7 + i * 11) % GLYPHS.length]}
          </span>
        );
      })}
    </span>
  );
}

// Stadium scoreboard for the headline numbers.
export default function Scoreboard({ items }) {
  const [ref, seen] = useSeen(0.4);

  return (
    <section ref={ref} aria-label="Sport at IIM Indore in numbers" className="bg-[#03081a] text-white">
      <dl className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-7 px-4 py-8 sm:px-6 lg:flex lg:justify-between lg:px-8">
        {items.map((s) => (
          <div key={s.label} className="flex flex-col-reverse gap-2">
            <dt className="text-sm text-white/75">{s.label}</dt>
            <dd
              className={`font-display font-extrabold ${
                String(s.value).length > 5 ? "text-[1.55rem] sm:text-5xl" : "text-4xl sm:text-5xl"
              }`}
            >
              <span className="sr-only">{s.value}</span>
              <Flaps value={s.value} run={seen} />
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
