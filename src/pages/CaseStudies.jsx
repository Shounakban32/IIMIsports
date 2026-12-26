import { useState } from "react";
import PageHeader from "../components/PageHeader";
import Reveal from "../components/Reveal";
import { caseStudies, imageFallback, imageOf } from "../data";

const filters = ["All", "Strategy", "Analytics", "Marketing", "Operations"];

const tagColor = {
  Analytics: "text-brand",
  Strategy: "text-magenta",
  Marketing: "text-pink",
  Operations: "text-teal",
};

export default function CaseStudies() {
  const [activeFilter, setActiveFilter] = useState("All");
  const visibleItems = caseStudies.filter(
    (item) => activeFilter === "All" || item.tag === activeFilter,
  );

  return (
    <>
      <PageHeader
        kicker="Sport and Management"
        title="Case Studies"
        subtitle="Curated sports-management reads that connect strategy, analytics, operations, and branding with the realities of modern sport."
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap gap-2">
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveFilter(filter)}
              className={`rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wide transition ${
                activeFilter === filter
                  ? "bg-brand text-white"
                  : "bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50 dark:bg-surface dark:text-slate-300 dark:ring-white/10 dark:hover:bg-surface-2"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {visibleItems.map((item, index) => (
            <Reveal
              key={item.id}
              delay={(index % 3) * 80}
              className="group flex flex-col overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200 transition hover:-translate-y-1 hover:shadow-lg dark:bg-surface dark:ring-white/10"
            >
              <div className="relative">
                <img
                  src={imageOf(item, 520, 320)}
                  onError={imageFallback(item, 520, 320)}
                  alt={item.title}
                  width={520}
                  height={320}
                  loading="lazy"
                  className="aspect-[12/7] w-full object-cover transition duration-500 group-hover:scale-105"
                />

                <span
                  className={`absolute left-3 top-3 rounded bg-white/92 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${tagColor[item.tag]}`}
                >
                  {item.tag}
                </span>
              </div>

              <div className="flex flex-1 flex-col p-5">
                <h3 className="font-display text-lg font-extrabold leading-snug text-ink dark:text-white">
                  {item.title}
                </h3>

                <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-gray-400 dark:text-slate-500">
                  {item.source}
                </p>

                <p className="mt-3 text-sm leading-relaxed text-gray-600 dark:text-slate-300">
                  {item.blurb}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </>
  );
}
