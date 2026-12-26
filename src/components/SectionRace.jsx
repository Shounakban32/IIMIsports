import { sectionWars, standings } from "../data";
import { useSeen } from "../motion";

function Runner() {
  return (
    <svg viewBox="0 0 60 64" className="runner h-14 w-14" aria-hidden="true">
      <circle cx="36" cy="8" r="6.500" fill="currentColor" />
      <path className="limb arm back" d="M32 19l-9 7 6 8" />
      <path className="limb leg back" d="M28 36l-2 12-9 7" />
      <line x1="33" y1="18" x2="28" y2="36" />
      <path className="limb leg" d="M28 36l6 11-3 12" />
      <path className="limb arm" d="M32 19l3 10 9 1" />
    </svg>
  );
}

// Section Wars as a race: the further along the lane, the more points.
export default function SectionRace() {
  const [ref, seen] = useSeen(0.3);
  const top = Math.max(1, ...standings.map((row) => row.pts));

  return (
    <div ref={ref} className={`track overflow-hidden rounded-md ${seen ? "is-done" : ""}`}>
      <ol>
        {standings.map((row) => (
          <li key={row.team} className="track-lane flex items-center px-4">
            <span className="w-24 shrink-0 font-display text-lg font-extrabold sm:w-32 sm:text-xl">
              {row.team}
            </span>
            <span className="relative h-full flex-1">
              <span
                className="track-runner flex items-center"
                style={{ left: seen ? `calc((100% - 6.500rem) * ${row.pts / top})` : 0 }}
              >
                <Runner />
                <span className="font-display text-2xl font-extrabold">
                  {row.pts}
                  <span className="sr-only"> points</span>
                </span>
              </span>
            </span>
          </li>
        ))}
      </ol>
      {sectionWars.note && <p className="bg-[#7f2a1a] px-4 py-3 text-sm">{sectionWars.note}</p>}
    </div>
  );
}
