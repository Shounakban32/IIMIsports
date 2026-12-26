import { Link } from "react-router-dom";
import { imageFallback, imageOf } from "../data";
import Icon from "./Icon";

// Each event renders in its own accent color for a vibrant, multi-color grid.
const themes = {
  magenta: {
    bar: "bg-magenta",
    tag: "text-magenta",
    ring: "hover:ring-magenta/40",
  },
  gold: {
    bar: "bg-gold",
    tag: "text-yellow-700",
    ring: "hover:ring-gold/50",
  },
  brand: {
    bar: "bg-brand",
    tag: "text-brand",
    ring: "hover:ring-brand/40",
  },
  teal: {
    bar: "bg-teal",
    tag: "text-teal",
    ring: "hover:ring-teal/40",
  },
  pink: {
    bar: "bg-pink",
    tag: "text-pink",
    ring: "hover:ring-pink/40",
  },
};

export default function EventCard({ event }) {
  const t = themes[event.color] || themes.brand;
  const content = (
    <>
      <div className="relative overflow-hidden">
        <img
          src={imageOf(event, 480, 280)}
          onError={imageFallback(event, 480, 280)}
          alt={event.title || event.name}
          width={480}
          height={280}
          className="aspect-[12/7] w-full object-cover transition duration-500 group-hover:scale-105"
          loading="lazy"
        />

        <span
          className={`absolute left-3 top-3 rounded bg-white/90 px-2 py-1 text-[10px] font-bold uppercase tracking-wide ${t.tag}`}
        >
          {event.tag}
        </span>

        <span className="absolute right-3 top-3 rounded bg-black/55 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
          {event.when}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-2">
          <span
            className={`inline-block h-5 w-1.5 rounded-full ${t.bar}`}
          />
          <h3 className="font-display text-lg font-extrabold text-ink dark:text-white">
            {event.name}
          </h3>
        </div>

        <p className="mt-2 text-sm leading-relaxed text-gray-600 dark:text-slate-300">
          {event.blurb}
        </p>

        {event.venue && (
          <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-slate-500">
            {event.venue}
          </p>
        )}

        <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-bold text-brand-600 dark:text-gold">
          Explore event
          <Icon name="arrowRight" className="h-4 w-4" />
        </span>
      </div>
    </>
  );

  if (event.href || event.route) {
    return (
      <Link
        to={event.href || event.route}
        className={`group flex h-full flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200 transition hover:-translate-y-1 hover:shadow-lg dark:bg-surface dark:ring-white/10 ${t.ring}`}
      >
        {content}
      </Link>
    );
  }

  return (
    <article
      className={`group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200 transition hover:-translate-y-1 hover:shadow-lg dark:bg-surface dark:ring-white/10 ${t.ring}`}
    >
      {content}
    </article>
  );
}
