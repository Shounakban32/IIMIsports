import { Link } from "react-router-dom";
import { sports } from "../data";

export default function SportTicker() {
  const run = (hidden) => (
    <ul className="flex" aria-hidden={hidden || undefined}>
      {sports.map((s) => (
        <li key={s.slug}>
          <Link
            to={`/sports?sport=${s.slug}`}
            tabIndex={hidden ? -1 : undefined}
            className="block whitespace-nowrap px-6 py-3 font-display text-2xl font-extrabold transition hover:bg-brand hover:text-gold"
          >
            {s.name}
          </Link>
        </li>
      ))}
    </ul>
  );

  return (
    <nav className="ticker" aria-label="Sports">
      <div>
        {run(false)}
        {run(true)}
      </div>
    </nav>
  );
}
