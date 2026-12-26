import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import SectionTitle from "../components/SectionTitle";
import Reveal from "../components/Reveal";
import {
  aboutSports,
  facilityStoryBullets,
  institute,
  mission,
  parseSectionLink,
} from "../data";

function scrollToSection(section) {
  if (!section) return;
  window.requestAnimationFrame(() => {
    const target = document.getElementById(section);
    if (!target) return;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
}

export default function About() {
  const location = useLocation();

  useEffect(() => {
    const section = parseSectionLink(location.search);
    scrollToSection(section);
  }, [location.search]);

  return (
    <>
      <PageHeader
        kicker="About Sports"
        title="About IIM Indore Sports"
        subtitle="An official overview of the Sports Committee, the institute identity behind it, and the campus ecosystem that supports participation, performance, and leadership."
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <Reveal as="section" className="surface p-6 sm:p-8">
          <SectionTitle title={aboutSports.title} />

          <div className="space-y-4 text-sm leading-relaxed text-gray-600 dark:text-slate-300">
            {aboutSports.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </div>
        </Reveal>

        <Reveal
          as="section"
          id="mission"
          className="mt-12 grid gap-6 xl:grid-cols-[1fr_1fr]"
        >
          <div className="surface p-6 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-magenta dark:text-pink">
              Mission
            </p>
            <h2 className="mt-4 font-display text-3xl font-extrabold text-ink dark:text-white">
              {mission.title}
            </h2>
            <div className="mt-4 space-y-4 text-sm leading-relaxed text-gray-600 dark:text-slate-300">
              {mission.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          </div>

          <div className="surface p-6 sm:p-8">
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-brand-600 dark:text-gold">
              Institute Identity
            </p>
            <h2 className="mt-4 font-display text-3xl font-extrabold text-ink dark:text-white">
              {institute.motto}
            </h2>
            <p className="mt-2 text-sm font-semibold text-gold">
              {institute.mottoMeaning}
            </p>
            <p className="mt-4 text-sm leading-relaxed text-gray-600 dark:text-slate-300">
              {institute.identityNarrative}
            </p>
          </div>
        </Reveal>

        <Reveal as="section" className="mt-12 surface p-6 sm:p-8">
          <SectionTitle title="Campus Infrastructure Story" />

          <p className="max-w-3xl text-sm leading-relaxed text-gray-600 dark:text-slate-300">
            IIM Indore publicly highlights its sports complex and related campus
            infrastructure as part of the student experience. The sporting
            ecosystem supports both structured competition and everyday fitness.
          </p>

          <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {facilityStoryBullets.map((item) => (
              <div
                key={item}
                className="rounded-2xl bg-gray-50 px-4 py-3 text-sm font-semibold text-ink ring-1 ring-gray-200 dark:bg-surface-2 dark:text-white dark:ring-white/10"
              >
                {item}
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal as="section" className="mt-12 rounded-2xl bg-brand-gradient p-8 text-white sm:p-10">
          <h2 className="font-display text-3xl font-extrabold">
            Explore the committee behind the culture
          </h2>
          <p className="mt-4 max-w-3xl text-sm leading-relaxed text-white/75">
            Learn how the Sports Committee turns the institute's sporting vision
            into leagues, events, contingents, facilities operations, and media
            storytelling all year long.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/committee"
              className="rounded-lg bg-gold px-5 py-3 text-sm font-bold text-brand transition hover:-translate-y-0.5 hover:brightness-105"
            >
              Committee Page
            </Link>
            <Link
              to="/contact"
              className="rounded-lg border border-white/30 px-5 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-white/10"
            >
              Contact SportsCom
            </Link>
          </div>
        </Reveal>
      </div>
    </>
  );
}
