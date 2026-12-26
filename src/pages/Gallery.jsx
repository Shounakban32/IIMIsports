import { startTransition, useDeferredValue, useState } from "react";
import PageHeader from "../components/PageHeader";
import SectionTitle from "../components/SectionTitle";
import LightboxGallery from "../components/LightboxGallery";
import Reveal from "../components/Reveal";
import { gallery, galleryCategories } from "../data";
import Icon from "../components/Icon";

export default function Gallery() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const deferredQuery = useDeferredValue(query);

  const visibleItems = gallery.filter((item) => {
    const matchesCategory =
      activeCategory === "All" || item.category === activeCategory;
    const haystack = `${item.title} ${item.caption} ${item.category}`.toLowerCase();
    const matchesQuery = haystack.includes(deferredQuery.trim().toLowerCase());
    return matchesCategory && matchesQuery;
  });

  return (
    <>
      <PageHeader
        kicker="In Pictures"
        title="Gallery"
        subtitle="A category-filtered visual archive of leagues, flagship events, contingent moments, and campus sport. Local images placed in public/photos/gallery are picked up automatically."
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Reveal as="section" className="surface p-5 sm:p-6">
          <SectionTitle title="Filter the Gallery" />

          <div className="grid gap-4 xl:grid-cols-[1.05fr_0.95fr]">
            <label className="flex items-center gap-3 rounded-2xl border border-gray-200 bg-white px-4 py-3 shadow-sm dark:border-white/10 dark:bg-surface-2">
              <Icon name="search" className="h-5 w-5 text-brand dark:text-gold" />
              <input
                type="search"
                value={query}
                onChange={(event) =>
                  startTransition(() => setQuery(event.target.value))
                }
                placeholder="Search moments, categories, and captions"
                className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-gray-400 dark:text-white dark:placeholder:text-slate-500"
              />
            </label>

            <div className="flex flex-wrap gap-2">
              {galleryCategories.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wide transition ${
                    activeCategory === category
                      ? "bg-brand text-white"
                      : "bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50 dark:bg-surface-2 dark:text-slate-300 dark:ring-white/10 dark:hover:bg-surface"
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>
        </Reveal>

        <div className="mt-12">
          <LightboxGallery items={visibleItems} masonry />
        </div>
      </div>
    </>
  );
}
