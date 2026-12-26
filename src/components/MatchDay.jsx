import { calendarItems } from "../data";
import SectionTitle from "./SectionTitle";

const statusStyle = {
  Upcoming: "bg-gold/15 text-yellow-700 dark:text-gold",
  Ongoing: "bg-pink/15 text-pink",
  Completed: "bg-brand/10 text-brand dark:text-sky-200",
};

function CalendarCard({ item }) {
  return (
    <article className="flex w-60 shrink-0 flex-col rounded-2xl bg-white p-4 shadow-sm ring-1 ring-gray-200 transition hover:-translate-y-0.5 hover:shadow-lg dark:bg-surface dark:ring-white/10">
      <div className="flex items-start justify-between gap-3">
        <span className="rounded-full bg-brand/5 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-brand dark:bg-white/10 dark:text-gold">
          {item.tag}
        </span>

        <span
          className={`rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide ${
            statusStyle[item.status] || statusStyle.Upcoming
          }`}
        >
          {item.status}
        </span>
      </div>

      <h3 className="mt-4 font-display text-lg font-extrabold text-ink dark:text-white">
        {item.title}
      </h3>

      <p className="mt-2 text-sm text-gray-600 dark:text-slate-300">
        {item.when}
      </p>
    </article>
  );
}

export default function MatchDay() {
  return (
    <section>
      <SectionTitle title="Season Markers" />

      <div className="scrollbar-thin snap-x-strip -mx-1 flex gap-3 overflow-x-auto px-1 pb-2">
        {calendarItems.map((item) => (
          <CalendarCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}
