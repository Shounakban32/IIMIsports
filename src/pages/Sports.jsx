import { useRef } from "react";
import { useSearchParams } from "react-router-dom";
import { courtFor } from "../arena/courts";
import Court from "../components/Court";
import Pending from "../components/Pending";
import { assetUrl, sports } from "../data";

export default function Sports() {
  const [params, setParams] = useSearchParams();
  const tabs = useRef([]);
  const found = sports.findIndex((s) => s.slug === params.get("sport"));
  const index = Math.max(0, found);
  const sport = sports[index];
  const court = courtFor(sport.slug);

  const pick = (i) => {
    const next = (i + sports.length) % sports.length;
    setParams({ sport: sports[next].slug }, { replace: true });
    tabs.current[next]?.focus({ preventScroll: true });
  };

  const onKey = (e) => {
    const move = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!move) return;
    e.preventDefault();
    // Focus moves at once, so it stays correct when keys are pressed quickly.
    pick(tabs.current.indexOf(document.activeElement) + move);
  };

  return (
    <>
      <section className="stage text-white" style={{ backgroundColor: court.around }}>
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-10 sm:px-6 lg:grid-cols-[17rem_1fr] lg:gap-14 lg:px-8 lg:py-14">
          <div className="min-w-0">
            <h1 className="text-4xl font-extrabold lg:text-5xl">Sports</h1>
            <div
              role="tablist"
              aria-label="Choose a sport"
              onKeyDown={onKey}
              className="scrollbar-thin -mx-4 mt-5 flex gap-1 overflow-x-auto px-4 pb-2 lg:mx-0 lg:block lg:px-0"
            >
              {sports.map((s, i) => (
                <button
                  key={s.slug}
                  ref={(el) => {
                    tabs.current[i] = el;
                  }}
                  type="button"
                  role="tab"
                  id={`tab-${s.slug}`}
                  aria-selected={i === index}
                  aria-controls="sport-panel"
                  tabIndex={i === index ? 0 : -1}
                  onClick={() => pick(i)}
                  className={`block shrink-0 whitespace-nowrap rounded-md px-3 py-1.5 text-left font-display text-xl font-extrabold transition-all lg:w-full ${
                    i === index
                      ? "bg-white text-brand lg:pl-6"
                      : "text-white/80 hover:bg-black/20 hover:text-white lg:hover:pl-5"
                  }`}
                >
                  {s.name}
                </button>
              ))}
            </div>
          </div>

          <div className="min-w-0 self-center">
            <Court key={sport.slug} sport={sport.slug} play filled className="w-full" />
          </div>
        </div>
      </section>

      <div
        id="sport-panel"
        role="tabpanel"
        aria-labelledby={`tab-${sport.slug}`}
        className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8"
      >
        <h2 className="text-4xl font-extrabold text-ink sm:text-5xl dark:text-white">{sport.name}</h2>

        <div className="mt-8 grid gap-10 md:grid-cols-3">
          <section>
            <h3 className="text-xl font-extrabold text-ink dark:text-white">League champions</h3>
            <dl className="mt-3 divide-y divide-gray-200 dark:divide-white/15">
              {sport.champions.map((c) => (
                <div key={c.id} className="flex items-baseline justify-between gap-4 py-3">
                  <dt className="text-sm text-gray-600 dark:text-slate-300">
                    {c.sport.replace(sport.name, "").trim() || "Open"}
                  </dt>
                  <dd className="font-display text-2xl font-extrabold text-brand dark:text-gold">
                    {c.winner}
                  </dd>
                </div>
              ))}
            </dl>
          </section>

          <section>
            <h3 className="text-xl font-extrabold text-ink dark:text-white">Captains</h3>
            {sport.captains.length ? (
              <ul className="mt-3 space-y-3">
                {sport.captains.map((c) => (
                  <li key={`${c.name}-${c.team}`} className="flex items-center gap-3">
                    {c.photo && (
                      <img src={assetUrl(c.photo)} alt="" className="h-12 w-12 rounded-full object-cover" />
                    )}
                    <span>
                      <strong className="block text-ink dark:text-white">{c.name}</strong>
                      <span className="text-sm text-gray-600 dark:text-slate-300">{c.team}</span>
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <Pending className="mt-3">Captain to be added</Pending>
            )}
          </section>

          <section>
            <h3 className="text-xl font-extrabold text-ink dark:text-white">History</h3>
            {sport.history.length ? (
              <ol className="mt-3 space-y-3">
                {sport.history.map((h) => (
                  <li key={`${h.year}-${h.text}`} className="text-sm text-gray-600 dark:text-slate-300">
                    <strong className="mr-2 font-display text-lg text-ink dark:text-white">{h.year}</strong>
                    {h.text}
                  </li>
                ))}
              </ol>
            ) : (
              <Pending className="mt-3">{sport.name} history to be added</Pending>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
