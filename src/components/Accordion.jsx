import { useState } from "react";
import Icon from "./Icon";

export default function Accordion({ items = [] }) {
  const [open, setOpen] = useState(() => (items[0] ? items[0].title : ""));

  return (
    <div className="space-y-3">
      {items.map((item) => {
        const expanded = open === item.title;

        return (
          <article
            key={item.title}
            className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200 dark:bg-surface dark:ring-white/10"
          >
            <button
              type="button"
              onClick={() => setOpen(expanded ? "" : item.title)}
              className="flex w-full items-start justify-between gap-4 px-5 py-4 text-left"
              aria-expanded={expanded}
            >
              <div>
                <h3 className="font-display text-lg font-extrabold text-ink dark:text-white">
                  {item.title}
                </h3>

                {item.summary && (
                  <p className="mt-1 text-sm text-gray-600 dark:text-slate-300">
                    {item.summary}
                  </p>
                )}
              </div>

              <span
                className={`mt-1 rounded-full bg-brand/5 p-2 text-brand transition dark:bg-white/10 dark:text-gold ${
                  expanded ? "rotate-180" : ""
                }`}
              >
                <Icon name="chevronDown" className="h-4 w-4" />
              </span>
            </button>

            {expanded && (
              <div className="border-t border-gray-100 px-5 py-4 dark:border-white/10">
                <ul className="space-y-2 text-sm leading-relaxed text-gray-600 dark:text-slate-300">
                  {(item.rules || []).map((rule) => (
                    <li key={rule} className="flex gap-3">
                      <span className="mt-1 h-2 w-2 shrink-0 rounded-full bg-gold" />
                      <span>{rule}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </article>
        );
      })}
    </div>
  );
}
