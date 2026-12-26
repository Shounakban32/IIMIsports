import { startTransition, useDeferredValue, useState } from "react";
import PageHeader from "../components/PageHeader";
import EventCard from "../components/EventCard";
import SectionTitle from "../components/SectionTitle";
import Reveal from "../components/Reveal";
import { eventCategories, events } from "../data";
import Icon from "../components/Icon";

export default function Events() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const deferredQuery = useDeferredValue(query);

  const filteredEvents = events.filter((event) => {
    const matchesCategory =
      activeCategory === "all" || event.category === activeCategory;
    const haystack = `${event.title} ${event.blurb} ${event.tag} ${event.venue}`.toLowerCase();
    const matchesQuery = haystack.includes(deferredQuery.trim().toLowerCase());
    return matchesCategory && matchesQuery;
  });

  return (
    <>
      <PageHeader
        kicker="Sporting Calendar"
        title="Events"
        subtitle="Explore the official IIM Indore Sports Committee calendar with event search, category filters, and dedicated pages for flagship tournaments and campus traditions."
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Reveal as="section" className="surface p-5 sm:p-6">
          <div className="grid gap-4 xl:grid-cols-[1.1fr_0.9fr] xl:items-center">
            <label className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white px-4 py-3 shadow-sm dark:border-white/10 dark:bg-surface-2">
              <Icon name="search" className="h-5 w-5 text-brand dark:text-gold" />
              <input
                type="search"
                value={query}
                onChange={(event) =>
                  startTransition(() => setQuery(event.target.value))
                }
                placeholder="Search events, tournaments, leagues, and campus traditions"
                className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-gray-400 dark:text-white dark:placeholder:text-slate-500"
              />
            </label>

            <div className="flex flex-wrap gap-2">
              {eventCategories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => setActiveCategory(category.id)}
                  className={`rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wide transition ${
                    activeCategory === category.id
                      ? "bg-brand text-white"
                      : "bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50 dark:bg-surface-2 dark:text-slate-300 dark:ring-white/10 dark:hover:bg-surface"
                  }`}
                >
                  {category.label}
                </button>
              ))}
            </div>
          </div>

          <p className="mt-4 text-sm text-gray-500 dark:text-slate-400">
            {filteredEvents.length} event
            {filteredEvents.length === 1 ? "" : "s"} matching the current view
          </p>
        </Reveal>

        <div className="mt-12">
          <SectionTitle title="Event Directory" />

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {filteredEvents.map((event, index) => (
              <Reveal key={event.id} delay={(index % 3) * 80}>
                <EventCard event={event} />
              </Reveal>
            ))}
          </div>

          {!filteredEvents.length && (
            <div className="mt-8 rounded-2xl bg-white p-8 text-center shadow-sm ring-1 ring-gray-200 dark:bg-surface dark:ring-white/10">
              <p className="font-display text-2xl font-extrabold text-ink dark:text-white">
                No events match this view
              </p>
              <p className="mt-3 text-sm text-gray-600 dark:text-slate-300">
                Try another keyword or switch back to a broader category filter.
              </p>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
