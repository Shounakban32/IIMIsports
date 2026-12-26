import { Link, useSearchParams } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import SectionTitle from "../components/SectionTitle";
import LightboxGallery from "../components/LightboxGallery";
import {
  gallery,
  highlights,
  imageFallback,
  imageOf,
  reels,
  videos,
} from "../data";

function YouTubeCard({ item }) {
  if (!item.id) {
    return (
      <div className="surface p-6">
        <p className="font-display text-xl font-extrabold text-ink dark:text-white">
          {item.title}
        </p>
        <p className="mt-3 text-sm text-gray-600 dark:text-slate-300">
          {item.description}
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200 dark:bg-surface dark:ring-white/10">
      <div className="embed-16x9 w-full">
        <iframe
          className="h-full w-full"
          src={`https://www.youtube-nocookie.com/embed/${item.id}`}
          title={item.title}
          loading="lazy"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      </div>

      <div className="p-4">
        <p className="font-semibold text-ink dark:text-slate-100">
          {item.title}
        </p>
        <p className="mt-2 text-sm text-gray-600 dark:text-slate-300">
          {item.description}
        </p>
      </div>
    </div>
  );
}

function ReelCard({ item }) {
  if (!item.url) {
    return (
      <div className="surface p-6">
        <p className="font-display text-xl font-extrabold text-ink dark:text-white">
          {item.title}
        </p>
        <p className="mt-3 text-sm text-gray-600 dark:text-slate-300">
          {item.description}
        </p>
      </div>
    );
  }

  const src = item.url.endsWith("/") ? `${item.url}embed` : `${item.url}/embed`;

  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200 dark:bg-surface dark:ring-white/10">
      <iframe
        className="h-[560px] w-full"
        src={src}
        title={item.title}
        loading="lazy"
        scrolling="no"
        allowTransparency="true"
        frameBorder="0"
      />
    </div>
  );
}

const tabs = [
  { id: "gallery", label: "Gallery" },
  { id: "videos", label: "Videos" },
  { id: "reels", label: "Reels" },
  { id: "highlights", label: "Highlights" },
];

export default function Media() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = tabs.find((tab) => tab.id === searchParams.get("tab"))
    ? searchParams.get("tab")
    : "gallery";
  const galleryPreview = gallery.slice(0, 8);

  return (
    <>
      <PageHeader
        kicker="Watch and Relive"
        title="Media"
        subtitle="Tabs for gallery, videos, reels, and highlights keep the official Sports Committee media archive structured and easy to update."
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSearchParams({ tab: tab.id })}
              className={`rounded-full px-4 py-2 text-xs font-bold uppercase tracking-wide transition ${
                activeTab === tab.id
                  ? "bg-brand text-white"
                  : "bg-white text-gray-600 ring-1 ring-gray-200 hover:bg-gray-50 dark:bg-surface dark:text-slate-300 dark:ring-white/10 dark:hover:bg-surface-2"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-10">
          {activeTab === "gallery" && (
            <>
              <SectionTitle
                title="Gallery Preview"
               
                to="/gallery"
                linkText="Open full gallery"
              />
              <LightboxGallery items={galleryPreview} />
            </>
          )}

          {activeTab === "videos" && (
            <>
              <SectionTitle title="YouTube Embeds" />
              <div className="grid gap-6 md:grid-cols-2">
                {videos.map((item) => (
                  <YouTubeCard key={item.key} item={item} />
                ))}
              </div>
            </>
          )}

          {activeTab === "reels" && (
            <>
              <SectionTitle title="Instagram Reels" />
              <div className="grid gap-6 sm:grid-cols-2">
                {reels.map((item) => (
                  <ReelCard key={item.key} item={item} />
                ))}
              </div>
            </>
          )}

          {activeTab === "highlights" && (
            <>
              <SectionTitle title="Highlight Stories" />
              <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
                {highlights.map((item) => (
                  <article
                    key={item.id}
                    className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200 dark:bg-surface dark:ring-white/10"
                  >
                    <img
                      src={imageOf(item, 480, 300)}
                      onError={imageFallback(item, 480, 300)}
                      alt={item.title}
                      width={480}
                      height={300}
                      loading="lazy"
                      className="aspect-[16/10] w-full object-cover"
                    />

                    <div className="p-5">
                      <p className="text-xs font-bold uppercase tracking-wide text-brand dark:text-gold">
                        {item.date}
                      </p>
                      <h3 className="mt-2 font-display text-xl font-extrabold text-ink dark:text-white">
                        {item.title}
                      </h3>
                      <p className="mt-3 text-sm text-gray-600 dark:text-slate-300">
                        {item.description}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="mt-12 rounded-2xl bg-brand-gradient p-6 text-white sm:p-8">
          <p className="font-display text-2xl font-extrabold">
            Media updates are data-driven
          </p>
          <p className="mt-3 max-w-3xl text-sm text-white/75">
            Gallery metadata comes from local assets in `public/photos/gallery`,
            while YouTube and Instagram sections can be refreshed by editing the
            structured media data arrays.
          </p>
          <div className="mt-5">
            <Link
              to="/gallery"
              className="inline-flex rounded-lg bg-gold px-5 py-3 text-sm font-bold text-brand transition hover:-translate-y-0.5 hover:brightness-105"
            >
              Open the full gallery
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
