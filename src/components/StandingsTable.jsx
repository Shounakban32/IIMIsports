import { standings } from "../data";
import Crest from "./Crest";

const formColor = {
  W: "bg-pitch text-white",
  D: "bg-gray-300 text-gray-700",
  L: "bg-pink text-white",
};

function FormPips({ form }) {
  return (
    <div className="flex gap-1">
      {form.map((r, i) => (
        <span
          key={i}
          className={`grid h-5 w-5 place-items-center rounded text-[10px] font-bold ${formColor[r]}`}
        >
          {r}
        </span>
      ))}
    </div>
  );
}

// Section Wars league table.
export default function StandingsTable() {
  return (
    <div className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-gray-200 dark:bg-surface dark:ring-white/10">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-sm">
          <thead>
            <tr className="bg-brand text-left text-xs uppercase tracking-wide text-white/80">
              <th className="px-4 py-3 font-semibold">#</th>
              <th className="px-4 py-3 font-semibold">Section</th>
              <th className="px-3 py-3 text-center font-semibold">Pl</th>
              <th className="px-3 py-3 text-center font-semibold">W</th>
              <th className="px-3 py-3 text-center font-semibold">D</th>
              <th className="px-3 py-3 text-center font-semibold">L</th>
              <th className="px-3 py-3 text-center font-semibold">Pts</th>
              <th className="px-4 py-3 font-semibold">Form</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100 dark:divide-white/5">
            {standings.map((row) => (
              <tr
                key={row.pos}
                className="transition hover:bg-gray-50 dark:hover:bg-white/5"
              >
                <td className="px-4 py-3">
                  <span
                    className={`inline-block w-6 text-center font-bold ${
                      row.pos <= 3
                        ? "border-l-4 border-gold pl-1 text-ink dark:text-white"
                        : "text-gray-500"
                    }`}
                  >
                    {row.pos}
                  </span>
                </td>

                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Crest
                      abbr={row.team.replace(/\s/g, "").slice(0, 3).toUpperCase()}
                      size={28}
                    />
                    <span className="font-semibold text-ink dark:text-slate-100">
                      {row.team}
                    </span>
                  </div>
                </td>

                <td className="px-3 py-3 text-center text-gray-600 dark:text-slate-400">
                  {row.p}
                </td>

                <td className="px-3 py-3 text-center text-gray-600 dark:text-slate-400">
                  {row.w}
                </td>

                <td className="px-3 py-3 text-center text-gray-600 dark:text-slate-400">
                  {row.d}
                </td>

                <td className="px-3 py-3 text-center text-gray-600 dark:text-slate-400">
                  {row.l}
                </td>

                <td className="px-3 py-3 text-center font-display text-base font-extrabold text-ink dark:text-white">
                  {row.pts}
                </td>

                <td className="px-4 py-3">
                  <FormPips form={row.form} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex flex-wrap gap-4 border-t border-gray-100 px-4 py-3 text-xs text-gray-500 dark:border-white/5 dark:text-slate-400">
        <span className="flex items-center gap-1">
          <span className="h-3 w-1 rounded bg-gold" />
          Top 3
        </span>

        <span>
          Pl = Played • Pts = Points • Section Wars leaderboard
        </span>

      </div>
    </div>
  );
}
