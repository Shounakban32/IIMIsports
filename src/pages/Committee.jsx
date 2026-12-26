import { useState } from "react";
import { Link } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import Pending from "../components/Pending";
import PlayerCard from "../components/PlayerCard";
import {
  committeeBatches,
  committeeIntro,
  committeeMembers,
  committeeStructure,
  committeeTeams,
} from "../data";

function Squad({ title, members }) {
  return (
    <section className="mt-10">
      <h3 className="text-2xl font-extrabold text-ink dark:text-white">{title}</h3>
      <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {members.map((m) => (
          <PlayerCard key={m.id} member={m} />
        ))}
      </div>
    </section>
  );
}

export default function Committee() {
  const [batch, setBatch] = useState(committeeBatches[0]?.id);
  const members = committeeMembers.filter((m) => m.batch === batch);
  const ids = committeeTeams.map((t) => t.id);
  const unassigned = members.filter((m) => !ids.includes(m.team));

  return (
    <>
      <PageHeader title="Committee" subtitle={committeeIntro} />

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="text-3xl font-extrabold text-ink sm:text-4xl dark:text-white">Team SportsCom</h2>
          <div role="group" aria-label="Choose a batch" className="flex flex-wrap gap-1 rounded-md bg-gray-100 p-1 dark:bg-surface">
            {committeeBatches.map((b) => (
              <button
                key={b.id}
                type="button"
                aria-pressed={b.id === batch}
                onClick={() => setBatch(b.id)}
                className={`rounded px-4 py-2 text-sm font-bold transition ${
                  b.id === batch
                    ? "bg-brand text-white"
                    : "text-ink hover:bg-white dark:text-slate-200 dark:hover:bg-surface-2"
                }`}
              >
                {b.label}
              </button>
            ))}
          </div>
        </div>

        {committeeTeams.map((team) => {
          const squad = members.filter((m) => m.team === team.id);
          return squad.length ? <Squad key={team.id} title={team.label} members={squad} /> : null;
        })}

        {!!unassigned.length && (
          <>
            <Pending className="mt-8">
              Senior Team and Junior Team split to be added. Everyone is listed together until then.
            </Pending>
            <Squad title="All members" members={unassigned} />
          </>
        )}

        {!members.length && <Pending className="mt-8">Members of this batch to be added</Pending>}

        <section className="mt-20">
          <h2 className="text-3xl font-extrabold text-ink sm:text-4xl dark:text-white">What the team runs</h2>
          <dl className="mt-6 grid gap-x-12 md:grid-cols-2">
            {committeeStructure.map((item) => (
              <div key={item.title} className="border-t-2 border-brand py-5 dark:border-gold">
                <dt className="font-display text-xl font-extrabold text-ink dark:text-white">{item.title}</dt>
                <dd className="mt-1 text-gray-600 dark:text-slate-300">{item.description}</dd>
              </div>
            ))}
          </dl>
          <Link to="/contact" className="mt-6 inline-block rounded-md bg-brand px-5 py-3 text-sm font-bold text-white transition hover:bg-gold hover:text-brand">
            Contact the committee
          </Link>
        </section>
      </div>
    </>
  );
}
