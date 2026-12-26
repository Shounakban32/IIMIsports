import { Link } from "react-router-dom";
import { assetUrl, sponsors } from "../data";

// Sponsor logos, or an invitation while there are none.
export function SponsorLogos() {
  return (
    <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
      {sponsors.map((s) => (
        <li key={s.name}>
          <a
            href={s.url || undefined}
            target="_blank"
            rel="noopener noreferrer"
            className="grid h-28 place-items-center rounded-md bg-white p-5 text-center font-display text-xl font-extrabold text-ink ring-1 ring-gray-200"
          >
            {s.logo ? (
              <img src={assetUrl(s.logo)} alt={s.name} className="max-h-full object-contain" />
            ) : (
              s.name
            )}
          </a>
        </li>
      ))}
    </ul>
  );
}

export default function SponsorStrip() {
  if (sponsors.length) return <SponsorLogos />;
  return (
    <div className="flex flex-wrap items-center justify-between gap-5 rounded-md border-2 border-dashed border-brand/40 p-6 sm:p-8 dark:border-white/30">
      <p className="max-w-md font-display text-2xl font-extrabold text-ink dark:text-white">
        Your logo could be on this hoarding.
      </p>
      <Link
        to="/sponsors"
        className="rounded-md bg-brand px-5 py-3 text-sm font-bold text-white transition hover:bg-gold hover:text-brand"
      >
        Sponsor IIM Indore sport
      </Link>
    </div>
  );
}
