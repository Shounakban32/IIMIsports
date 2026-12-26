import { useRef, useState } from "react";
import Court from "../components/Court";
import PageHeader from "../components/PageHeader";
import Pending from "../components/Pending";
import { clubs, imageFallback, imageOf, leagues } from "../data";
import { confetti } from "../motion";

function Trophy({ className }) {
  return (
    <svg viewBox="0 0 80 100" className={className} aria-hidden="true">
      <path d="M20 16H8c0 20 6 28 17 30M60 16h12c0 20-6 28-17 30" fill="none" stroke="#d48e00" strokeWidth="5" />
      <path d="M18 8h44c0 30-6 48-22 52C24 56 18 38 18 8Z" fill="#f5b301" />
      <path d="M26 12h7c0 20 1 32 5 42C28 46 26 30 26 12Z" fill="#ffe9a6" />
      <path d="M36 58h8l3 16H33Z" fill="#d48e00" />
      <path d="M24 74h32v8H24Z" fill="#f5b301" />
      <path d="M18 82h44v18H18Z" fill="#2b1a12" />
    </svg>
  );
}

function Names({ title, list, empty }) {
  return (
    <section>
      <h4 className="text-lg font-extrabold text-ink dark:text-white">{title}</h4>
      {list.length ? (
        <ul className="mt-3 columns-2 gap-6 text-sm text-gray-700 dark:text-slate-200">
          {list.map((p) => (
            <li key={p.name || p} className="break-inside-avoid py-1">
              {p.name || p}
              {p.sport && <span className="text-gray-500 dark:text-slate-400"> ({p.sport})</span>}
            </li>
          ))}
        </ul>
      ) : (
        <Pending className="mt-3">{empty}</Pending>
      )}
    </section>
  );
}

export default function Leagues() {
  const [clubSlug, setClubSlug] = useState(clubs[0]?.slug);
  const [open, setOpen] = useState(null);
  const dialog = useRef(null);
  const club = clubs.find((c) => c.slug === clubSlug);
  const most = Math.max(1, ...clubs.map((c) => c.titles.length));

  const show = (item) => {
    setOpen(item);
    dialog.current.showModal();
    confetti(window.innerWidth / 2, window.innerHeight * 0.45, dialog.current);
  };

  return (
    <>
      <PageHeader title="Leagues" subtitle={leagues.description} />

      <section className="cabinet py-14 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-extrabold sm:text-4xl">Trophy cabinet</h2>
          <p className="mt-2 text-white/80">Choose a trophy to see who won it.</p>

          <ul className="mt-8 grid grid-cols-2 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
            {leagues.champions.map((item) => (
              <li key={item.id}>
                <button
                  type="button"
                  onClick={() => show(item)}
                  className="trophy-slot flex w-full flex-col items-center px-2 pt-4"
                >
                  <span className="relative text-sm font-semibold text-white/90">{item.sport}</span>
                  <Trophy className="relative mt-3 h-28" />
                </button>
                <p className="mt-4 text-center font-display text-xl font-extrabold text-gold">{item.winner}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <dialog
        ref={dialog}
        className="winner bg-white dark:bg-surface"
        aria-labelledby="winner-title"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        {open && (
          <div>
            <img
              src={imageOf(open, 900, 500)}
              onError={imageFallback(open, 900, 500)}
              alt=""
              className="aspect-[9/4.500] w-full object-cover"
            />
            <div className="p-6 sm:p-8">
              <p className="text-gray-600 dark:text-slate-300">{open.sport} champions</p>
              <h2 id="winner-title" className="text-5xl font-extrabold text-brand dark:text-gold">
                {open.winner}
              </h2>
              <h3 className="mt-6 text-lg font-extrabold text-ink dark:text-white">Past winners</h3>
              {open.past.length ? (
                <ul className="mt-2 divide-y divide-gray-200 text-sm dark:divide-white/15">
                  {open.past.map((h) => (
                    <li key={h.season} className="flex items-center gap-4 py-3 text-ink dark:text-white">
                      {h.photo && (
                        <img src={imageOf({ image: h.photo })} alt="" className="h-14 w-20 rounded object-cover" />
                      )}
                      <span>{h.season}</span>
                      <strong className="ml-auto">{h.winner}</strong>
                    </li>
                  ))}
                </ul>
              ) : (
                <Pending className="mt-2">Past winners and photos to be added</Pending>
              )}
              <button
                type="button"
                onClick={() => dialog.current.close()}
                className="mt-6 rounded-md bg-brand px-5 py-3 text-sm font-bold text-white transition hover:bg-gold hover:text-brand"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </dialog>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-extrabold text-ink sm:text-4xl dark:text-white">Clubs</h2>
        <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_1.200fr]">
          <div role="group" aria-label="Choose a club" className="space-y-2">
            {clubs.map((c) => (
              <button
                key={c.slug}
                type="button"
                aria-pressed={c.slug === clubSlug}
                onClick={() => setClubSlug(c.slug)}
                className={`relative flex w-full items-center justify-between overflow-hidden rounded-md px-5 py-4 text-left ring-1 transition ${
                  c.slug === clubSlug
                    ? "bg-brand text-white ring-brand"
                    : "bg-white text-ink ring-gray-200 hover:ring-brand dark:bg-surface dark:text-white dark:ring-white/15 dark:hover:ring-gold"
                }`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute inset-y-0 left-0 ${c.slug === clubSlug ? "bg-brand-500" : "bg-gold/20"}`}
                  style={{ width: `${(c.titles.length / most) * 100}%` }}
                />
                <span className="relative font-display text-2xl font-extrabold">{c.name}</span>
                <span className="relative text-sm font-semibold">
                  {c.titles.length} {c.titles.length === 1 ? "title" : "titles"}
                </span>
              </button>
            ))}
          </div>

          {club && (
            <div key={club.slug} className="surface relative overflow-hidden !rounded-md p-6 sm:p-8">
              <div className="relative -mx-6 -mt-6 mb-6 overflow-hidden bg-brand-gradient p-6 text-white sm:-mx-8 sm:-mt-8 sm:p-8">
                <Court sport="football" className="absolute -right-10 -top-8 w-72 opacity-25" />
                <h3 className="relative text-5xl font-extrabold">{club.name}</h3>
                {club.about && <p className="relative mt-2 max-w-md text-white/85">{club.about}</p>}
              </div>
              <h4 className="text-lg font-extrabold text-ink dark:text-white">Titles</h4>
              <ul className="mt-3 flex flex-wrap gap-2">
                {club.titles.map((t) => (
                  <li key={t} className="rounded-md bg-gold px-3 py-1.5 text-sm font-bold text-brand-700">
                    {t}
                  </li>
                ))}
              </ul>
              <div className="mt-8 grid gap-8 sm:grid-cols-2">
                <Names title="Players" list={club.players} empty="Player list to be added" />
                <Names title="Retired players" list={club.retired} empty="Retired players to be added" />
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
