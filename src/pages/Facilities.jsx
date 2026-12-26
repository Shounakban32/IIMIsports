import PageHeader from "../components/PageHeader";
import SectionTitle from "../components/SectionTitle";
import Icon from "../components/Icon";
import Reveal from "../components/Reveal";
import {
  facilities,
  facilityOverview,
  facilityStoryBullets,
  imageFallback,
  imageOf,
  institute,
} from "../data";

export default function Facilities() {
  return (
    <>
      <PageHeader
        kicker="On Campus"
        title="Sports Facilities"
        subtitle={`The sporting infrastructure of IIM Indore supports both recreational and competitive play across the campus at ${institute.address}.`}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Reveal as="section" className="grid gap-6 xl:grid-cols-[1.05fr_0.95fr]">
          <div className="surface p-6 sm:p-8">
            <SectionTitle title="Facilities Overview" />

            <div className="space-y-4 text-sm leading-relaxed text-gray-600 dark:text-slate-300">
              {facilityOverview.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>

          <div className="surface p-6 sm:p-8">
            <h2 className="font-display text-2xl font-extrabold text-ink dark:text-white">
              Campus Sports Story
            </h2>

            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {facilityStoryBullets.map((item) => (
                <div
                  key={item}
                  className="rounded-2xl bg-gray-50 px-4 py-3 text-sm font-semibold text-ink ring-1 ring-gray-200 dark:bg-surface-2 dark:text-white dark:ring-white/10"
                >
                  {item}
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        <div className="mt-14">
          <SectionTitle title="Facility Cards" />

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {facilities.map((facility, index) => (
              <Reveal
                key={facility.id}
                delay={(index % 3) * 80}
                className="group overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200 transition hover:-translate-y-1 hover:shadow-lg dark:bg-surface dark:ring-white/10"
              >
                <div className="relative">
                  <img
                    src={imageOf(facility, 520, 320)}
                    onError={imageFallback(facility, 520, 320)}
                    alt={facility.name}
                    width={520}
                    height={320}
                    loading="lazy"
                    className="aspect-[16/10] w-full object-cover transition duration-500 group-hover:scale-105"
                  />

                  <span className="absolute left-4 top-4 rounded-full bg-white/92 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-brand shadow-sm">
                    {facility.highlight}
                  </span>
                </div>

                <div className="p-5">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-2xl bg-brand text-sm font-bold text-white">
                      {facility.icon}
                    </span>
                    <h3 className="font-display text-xl font-extrabold text-ink dark:text-white">
                      {facility.name}
                    </h3>
                  </div>

                  <p className="mt-3 text-sm leading-relaxed text-gray-600 dark:text-slate-300">
                    {facility.desc}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <div className="mt-16">
          <SectionTitle title="Find Us" />

          <div className="overflow-hidden rounded-2xl shadow-sm ring-1 ring-gray-200 dark:ring-white/10">
            <iframe
              title="IIM Indore campus map"
              src={institute.mapEmbedUrl}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="h-[320px] w-full sm:h-[440px]"
              allowFullScreen
            />
          </div>

          <p className="mt-3 flex items-center gap-2 text-sm text-gray-500 dark:text-slate-400">
            <Icon name="pin" className="h-4 w-4 shrink-0" />
            {institute.address}
          </p>
        </div>
      </div>
    </>
  );
}
