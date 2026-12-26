import { Link } from "react-router-dom";
import Icon from "../components/Icon";
import PageHeader from "../components/PageHeader";
import Pending from "../components/Pending";
import { assetUrl, collabs, otherEvents } from "../data";

function Collab({ item }) {
  const body = (
    <>
      <span className="grid h-24 w-24 shrink-0 place-items-center rounded-full bg-brand text-gold ring-4 ring-gold transition duration-500 group-hover:rotate-[360deg]">
        {item.logo ? (
          <img src={assetUrl(item.logo)} alt="" className="h-full w-full rounded-full object-cover" />
        ) : (
          <Icon name={item.icon} className="h-11 w-11" strokeWidth={1.5} />
        )}
      </span>
      <span>
        <strong className="block font-display text-2xl font-extrabold text-ink dark:text-white">{item.name}</strong>
        {item.partner && <span className="text-gray-600 dark:text-slate-300">With {item.partner}</span>}
      </span>
    </>
  );
  const style = "group flex items-center gap-5";
  return item.href ? (
    <Link to={item.href} className={style}>{body}</Link>
  ) : (
    <div className={style}>{body}</div>
  );
}

export default function OtherEvents() {
  return (
    <>
      <PageHeader title="Other events" subtitle="Tournaments with their own rulebooks, and events we run with other clubs and committees." />
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <h2 className="text-3xl font-extrabold text-ink sm:text-4xl dark:text-white">Events and rulebooks</h2>
        <ul className="mt-6 divide-y divide-gray-200 border-y border-gray-200 dark:divide-white/15 dark:border-white/15">
          {otherEvents.map((e) => (
            <li key={e.name} className="flex flex-wrap items-center justify-between gap-4 py-6">
              <div>
                <h3 className="text-3xl font-extrabold text-ink dark:text-white">{e.name}</h3>
                <p className="mt-1 text-gray-600 dark:text-slate-300">{e.about || "Details to be added"}</p>
              </div>
              {e.rulebook ? (
                <a
                  href={assetUrl(e.rulebook)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-md bg-brand px-5 py-3 text-sm font-bold text-white transition hover:bg-gold hover:text-brand"
                >
                  <Icon name="file" className="h-5 w-5" />
                  Open rulebook (PDF)
                </a>
              ) : (
                <Pending>Rulebook PDF to be added</Pending>
              )}
            </li>
          ))}
        </ul>

        <h2 className="mt-16 text-3xl font-extrabold text-ink sm:text-4xl dark:text-white">Run with other clubs</h2>
        <div className="mt-8 grid gap-10 sm:grid-cols-2 lg:grid-cols-3">
          {collabs.map((c) => (
            <Collab key={c.name} item={c} />
          ))}
        </div>
      </div>
    </>
  );
}
