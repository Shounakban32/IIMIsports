import { useEffect } from "react";
import { useLocation, useParams } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import SectionTitle from "../components/SectionTitle";
import LightboxGallery from "../components/LightboxGallery";
import Accordion from "../components/Accordion";
import Reveal from "../components/Reveal";
import { findEventBySlug, parseSectionLink } from "../data";
import NotFound from "./NotFound";

function scrollToSection(section) {
  if (!section) return;
  window.requestAnimationFrame(() => {
    const target = document.getElementById(section);
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

export default function EventDetail() {
  const { slug } = useParams();
  const location = useLocation();
  const event = findEventBySlug(slug);

  useEffect(() => {
    const section = parseSectionLink(location.search);
    scrollToSection(section);
  }, [location.search]);

  if (!event) return <NotFound />;

  return (
    <>
      <PageHeader
        kicker={event.tag}
        title={event.title}
        subtitle={event.blurb}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Reveal as="section" className="grid gap-4 sm:grid-cols-3">
          {event.facts.map((fact, index) => (
            <div
              key={fact.label}
              className={`rounded-2xl p-6 shadow-sm ${
                index === 0
                  ? "bg-brand text-white"
                  : index === 1
                    ? "bg-gold text-brand"
                    : "bg-magenta text-white"
              }`}
            >
              <p className="text-xs font-bold uppercase tracking-[0.22em] opacity-75">
                {fact.label}
              </p>
              <p className="mt-3 font-display text-2xl font-extrabold">
                {fact.value}
              </p>
            </div>
          ))}
        </Reveal>

        <Reveal as="section" className="mt-12 surface p-6 sm:p-8">
          <SectionTitle title="Overview" />
          <div className="space-y-4 text-sm leading-relaxed text-gray-600 dark:text-slate-300">
            {event.overview.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </Reveal>

        {!!event.sections.length && (
          <div className="mt-12 grid gap-6 xl:grid-cols-2">
            {event.sections.map((section, index) => (
              <Reveal
                key={section.title}
                id={section.id}
                delay={index * 80}
                className="surface p-6 sm:p-8"
              >
                <h2 className="font-display text-2xl font-extrabold text-ink dark:text-white">
                  {section.title}
                </h2>
                <div className="mt-4 space-y-4 text-sm leading-relaxed text-gray-600 dark:text-slate-300">
                  {section.content.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </Reveal>
            ))}
          </div>
        )}

        {!!event.sports.length && (
          <Reveal as="section" className="mt-12 surface p-6 sm:p-8">
            <SectionTitle title="Featured Sports" />
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {event.sports.map((sport) => (
                <div
                  key={sport}
                  className="rounded-2xl bg-gray-50 px-4 py-3 text-sm font-semibold text-ink ring-1 ring-gray-200 dark:bg-surface-2 dark:text-white dark:ring-white/10"
                >
                  {sport}
                </div>
              ))}
            </div>
          </Reveal>
        )}

        {!!event.rules.length && (
          <Reveal as="section" className="mt-12">
            <SectionTitle title="Expandable Rules" />
            <Accordion items={event.rules} />
          </Reveal>
        )}

        {event.trophy && (
          <Reveal as="section" className="mt-12 rounded-2xl bg-brand-gradient p-8 text-white sm:p-10">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-gold">
              Trophy Section
            </p>
            <h2 className="mt-4 font-display text-3xl font-extrabold">
              {event.trophy.title}
            </h2>
            <p className="mt-4 max-w-3xl text-sm leading-relaxed text-white/75">
              {event.trophy.description}
            </p>
          </Reveal>
        )}

        {!!event.gallery.length && (
          <Reveal as="section" className="mt-12">
            <SectionTitle title="Event Gallery" />
            <LightboxGallery items={event.gallery} />
          </Reveal>
        )}
      </div>
    </>
  );
}
