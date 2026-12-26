import { courtFor } from "../arena/courts";
import { prefersStill } from "../motion";

// Draws a playing surface line by line. With `play`, the ball runs its rally.
export default function Court({ sport, play = false, filled = false, className = "" }) {
  const court = courtFor(sport);
  return (
    <svg key={sport} viewBox="0 0 300 200" className={className} aria-hidden="true">
      {filled && <path d={court.lines[0]} fill={court.floor} />}
      {court.lines.map((d, i) => (
        <path
          key={d}
          d={d}
          pathLength="1"
          className="court-line"
          style={{ animationDelay: `${i * 110}ms` }}
        />
      ))}
      {play && !prefersStill() && (
        <circle r="4.5" fill="#f5b301" stroke="#050d28" strokeWidth="1">
          <animateMotion dur="4.2s" repeatCount="indefinite" path={court.rally} />
        </circle>
      )}
    </svg>
  );
}
