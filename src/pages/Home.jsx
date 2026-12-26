import { Link } from "react-router-dom";
import Hero from "../components/Hero";
import Carousel from "../components/Carousel";
import MatchDay from "../components/MatchDay";
import Sidebar from "../components/Sidebar";
import NewsGrid from "../components/NewsGrid";
import SectionRace from "../components/SectionRace";
import SponsorStrip from "../components/SponsorStrip";
import SportTicker from "../components/SportTicker";
import PlayerCard from "../components/PlayerCard";
import EventCard from "../components/EventCard";
import SectionTitle from "../components/SectionTitle";
import Reveal from "../components/Reveal";
import {
  aboutSports,
  achievements,
  committeeMembers,
  events,
  facilities,
  imageFallback,
  imageOf,
  institute,
  interIIM,
  mission,
} from "../data";

function AchievementCard({ item }) {
  return (
    <article className="surface p-5">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-magenta dark:text-pink">
            {item.tag}
          </p>
          <h3 className="mt-2 font-display text-2xl font-extrabold text-ink dark:text-white">
            {item.name}
          </h3>
        </div>

        <div className="rounded-2xl bg-gold px-4 py-3 text-center text-brand">
          <div className="font-display text-3xl font-extrabold">
            {item.total}
          </div>
          <div className="text-[10px] font-bold uppercase tracking-wide">
            Medals
          </div>
        </div>
      </div>

      <p className="mt-3 text-sm text-gray-600 dark:text-slate-300">
        {item.summary}
      </p>

      <div className="mt-4 flex flex-wrap gap-2 text-xs font-bold uppercase tracking-wide">
        <span className="rounded-full bg-gold/15 px-3 py-1 text-yellow-700 dark:text-gold">
          {item.gold} Gold
        </span>
        <span className="rounded-full bg-brand/10 px-3 py-1 text-brand dark:text-sky-200">
          {item.silver} Silver
        </span>
        <span className="rounded-full bg-magenta/10 px-3 py-1 text-magenta dark:text-pink">
          {item.bronze} Bronze
        </span>
      </div>
    </article>
  );
}

export default function Home() {
  return (
    <div className="bg-gray-50 dark:bg-night">
      <Hero />
      <SportTicker />

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex gap-8">
          <Sidebar />

          <main className="min-w-0 flex-1 space-y-16 py-6 pb-16">
            <Reveal>
              <Carousel />
            </Reveal>

            <Reveal as="section">
              <MatchDay />
            </Reveal>

            <Reveal as="section" className="grid gap-6 xl:grid-cols-[1.15fr_0.85fr]">
              <div className="surface p-6 sm:p-8">
                <h2 className="font-display text-3xl font-extrabold text-ink sm:text-4xl dark:text-white">
                  Building leaders beyond the classroom
                </h2>

                <div className="mt-4 space-y-4 text-sm leading-relaxed text-gray-600 dark:text-slate-300">
                  {aboutSports.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    to="/about"
                    className="rounded-lg bg-brand px-5 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-brand-600"
                  >
                    Read About Sports
                  </Link>
                  <Link
                    to="/committee"
                    className="rounded-lg border border-gray-200 px-5 py-3 text-sm font-bold text-ink transition hover:-translate-y-0.5 hover:bg-gray-50 dark:border-white/10 dark:text-white dark:hover:bg-white/5"
                  >
                    Meet the Committee
                  </Link>
                </div>
              </div>

              <div className="surface p-6 sm:p-8">
                <h3 className="font-display text-2xl font-extrabold text-ink sm:text-3xl dark:text-white">
                  {institute.motto}
                </h3>
                <p className="mt-2 text-sm font-semibold text-gold">
                  {institute.mottoMeaning}
                </p>

                <div className="mt-4 space-y-4 text-sm leading-relaxed text-gray-600 dark:text-slate-300">
                  {mission.paragraphs.map((paragraph) => (
                    <p key={paragraph}>{paragraph}</p>
                  ))}
                </div>
              </div>
            </Reveal>

            <Reveal as="section">
              <SectionTitle
                title={interIIM.title}
               
                to="/achievements"
                linkText="Season achievements"
              />

              <p className="mb-6 max-w-3xl text-sm leading-relaxed text-gray-600 dark:text-slate-300">
                {interIIM.description}
              </p>

              <div className="grid gap-5 lg:grid-cols-2">
                {achievements.map((item, index) => (
                  <Reveal key={item.slug} delay={(index % 2) * 80}>
                    <AchievementCard item={item} />
                  </Reveal>
                ))}
              </div>
            </Reveal>

            <Reveal as="section">
              <SectionTitle title="Latest Updates" />
              <NewsGrid />
            </Reveal>

            <Reveal as="section">
              <SectionTitle
                title="Section Wars"
               
                to="/section-wars"
                linkText="Full leaderboard"
              />
              <SectionRace />
            </Reveal>

            <section>
              <Reveal>
                <SectionTitle
                  title="Signature Events"
                 
                  to="/events"
                  linkText="All events"
                />
              </Reveal>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {events.slice(0, 6).map((event, index) => (
                  <Reveal key={event.id} delay={(index % 3) * 80}>
                    <EventCard event={event} />
                  </Reveal>
                ))}
              </div>
            </section>

            <Reveal as="section">
              <SectionTitle
                title="Campus Facilities"
               
                to="/facilities"
                linkText="Explore facilities"
              />

              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-4">
                {facilities.slice(0, 4).map((facility) => (
                  <article
                    key={facility.id}
                    className="group overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200 transition hover:-translate-y-1 hover:shadow-lg dark:bg-surface dark:ring-white/10"
                  >
                    <img
                      src={imageOf(facility, 360, 220)}
                      onError={imageFallback(facility, 360, 220)}
                      alt={facility.name}
                      width={360}
                      height={220}
                      loading="lazy"
                      className="aspect-[5/3] w-full object-cover transition duration-500 group-hover:scale-105"
                    />

                    <div className="p-4">
                      <h3 className="font-display text-lg font-extrabold text-ink dark:text-white">
                        {facility.name}
                      </h3>
                      <p className="mt-2 text-sm text-gray-600 dark:text-slate-300">
                        {facility.desc}
                      </p>
                    </div>
                  </article>
                ))}
              </div>
            </Reveal>

            <Reveal as="section" className="surface overflow-hidden p-6 sm:p-8">
              <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
                <div>
                  <h2 className="font-display text-3xl font-extrabold text-ink sm:text-4xl dark:text-white">
                    Student leadership behind every season
                  </h2>
                  <p className="mt-4 text-sm leading-relaxed text-gray-600 dark:text-slate-300">
                    The Sports Committee shapes the calendar, manages contingents,
                    captures the stories, and keeps the campus sporting culture
                    moving all year long.
                  </p>

                  <div className="mt-6 flex flex-wrap gap-3">
                    <Link
                      to="/committee"
                      className="rounded-lg bg-brand px-5 py-3 text-sm font-bold text-white transition hover:-translate-y-0.5 hover:bg-brand-600"
                    >
                      Committee Page
                    </Link>
                    <Link
                      to="/contact"
                      className="rounded-lg border border-gray-200 px-5 py-3 text-sm font-bold text-ink transition hover:-translate-y-0.5 hover:bg-gray-50 dark:border-white/10 dark:text-white dark:hover:bg-white/5"
                    >
                      Contact SportsCom
                    </Link>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
                  {committeeMembers.slice(0, 6).map((member) => (
                    <PlayerCard key={member.id} member={member} />
                  ))}
                </div>
              </div>
            </Reveal>

            <section>
              <SectionTitle title="Sponsors" to="/sponsors" linkText="Sponsors page" />
              <SponsorStrip />
            </section>

            <Reveal
              as="section"
              className="relative overflow-hidden rounded-2xl bg-brand-gradient p-8 text-center text-white sm:p-12"
            >
              <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gold/20 blur-3xl animate-float-slow" />

              <h2 className="relative text-2xl font-extrabold sm:text-3xl">
                Represent the spirit of{" "}
                <span className="text-gradient">Planet-I</span>
              </h2>

              <p className="relative mx-auto mt-3 max-w-2xl text-sm text-white/75 sm:text-base">
                From Dronotsav and Section Wars to Inter-IIM campaigns and alumni
                festivals, the Sports Committee portal brings every major moment of
                IIM Indore sport into one official home.
              </p>

              <div className="relative mt-6 flex flex-wrap justify-center gap-3">
                <Link
                  to="/events"
                  className="rounded-lg bg-gold px-6 py-3 font-bold text-brand transition hover:-translate-y-0.5 hover:brightness-105"
                >
                  Explore Events
                </Link>

                <Link
                  to="/gallery"
                  className="rounded-lg border border-white/30 px-6 py-3 font-bold text-white transition hover:-translate-y-0.5 hover:bg-white/10"
                >
                  View Gallery
                </Link>
              </div>
            </Reveal>
          </main>
        </div>
      </div>
    </div>
  );
}
