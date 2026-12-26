import PageHeader from "../components/PageHeader";
import SectionTitle from "../components/SectionTitle";
import Reveal from "../components/Reveal";
import { achievementMilestones, achievementOverview, achievementSeason, achievements, medalTally } from "../data";

const tallyColor = {
  gold: "bg-gold text-brand",
  brand: "bg-brand text-white",
  magenta: "bg-magenta text-white",
};

export default function Achievements() {
  return (
    <>
      <PageHeader
        kicker={`Season ${achievementSeason}`}
        title="Achievements"
        subtitle={achievementOverview}
      />

      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(120px,1fr))] gap-3 sm:gap-5">
          {medalTally.map((item, index) => (
            <Reveal
              key={item.label}
              delay={index * 80}
              className={`rounded-2xl ${tallyColor[item.color]} p-6 text-center shadow-sm`}
            >
              <div className="font-display text-4xl font-extrabold sm:text-5xl">
                {item.count}
              </div>
              <div className="mt-1 text-sm font-bold uppercase tracking-wide opacity-80">
                {item.label}
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-14">
          <SectionTitle title="Tournament Cards" />

          <div className="grid gap-6 lg:grid-cols-2">
            {achievements.map((item, index) => (
              <Reveal
                key={item.slug}
                delay={(index % 2) * 90}
                className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200 dark:bg-surface dark:ring-white/10"
              >
                <div className="p-6 sm:p-7">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <span className="rounded-full bg-brand/5 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-brand dark:bg-white/10 dark:text-gold">
                        {item.tag}
                      </span>
                      <h2 className="mt-4 font-display text-2xl font-extrabold text-ink dark:text-white">
                        {item.name}
                      </h2>
                    </div>

                    <div className="rounded-2xl bg-gray-50 px-4 py-3 text-center ring-1 ring-gray-200 dark:bg-surface-2 dark:ring-white/10">
                      <div className="font-display text-3xl font-extrabold text-brand dark:text-gold">
                        {item.total}
                      </div>
                      <div className="text-[10px] font-bold uppercase tracking-wide text-gray-500 dark:text-slate-400">
                        Total Medals
                      </div>
                    </div>
                  </div>

                  <p className="mt-4 text-sm leading-relaxed text-gray-600 dark:text-slate-300">
                    {item.summary}
                  </p>

                  <div className="mt-5 grid grid-cols-3 gap-3">
                    <div className="rounded-2xl bg-gold/15 p-4 text-center dark:bg-gold/10">
                      <div className="font-display text-3xl font-extrabold text-yellow-700 dark:text-gold">
                        {item.gold}
                      </div>
                      <div className="mt-1 text-[10px] font-bold uppercase tracking-wide text-yellow-700/80 dark:text-gold/90">
                        Gold
                      </div>
                    </div>

                    <div className="rounded-2xl bg-brand/10 p-4 text-center dark:bg-brand/20">
                      <div className="font-display text-3xl font-extrabold text-brand dark:text-sky-200">
                        {item.silver}
                      </div>
                      <div className="mt-1 text-[10px] font-bold uppercase tracking-wide text-brand/80 dark:text-sky-200/80">
                        Silver
                      </div>
                    </div>

                    <div className="rounded-2xl bg-magenta/10 p-4 text-center dark:bg-magenta/20">
                      <div className="font-display text-3xl font-extrabold text-magenta dark:text-pink">
                        {item.bronze}
                      </div>
                      <div className="mt-1 text-[10px] font-bold uppercase tracking-wide text-magenta/80 dark:text-pink/80">
                        Bronze
                      </div>
                    </div>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <div className="mt-14">
          <SectionTitle title="Achievement Milestones" />

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {achievementMilestones.map((item, index) => (
              <Reveal
                key={item.label}
                delay={index * 80}
                className="rounded-2xl bg-brand-gradient p-6 text-white shadow-sm"
              >
                <div className="font-display text-4xl font-extrabold text-gold">
                  {item.value}
                </div>
                <p className="mt-2 text-sm font-semibold uppercase tracking-wide text-white/75">
                  {item.label}
                </p>
              </Reveal>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
