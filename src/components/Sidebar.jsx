import { Link } from "react-router-dom";
import { navLinks, standings, calendarItems } from "../data";
import Crest from "./Crest";
import Icon from "./Icon";
import SecretaryContact from "./SecretaryContact";
import SocialLinks from "./SocialLinks";

// Map each nav label to an SVG icon (no emoji as structural icons).
const navIcon = {
  Home: "home",
  Sports: "ball",
  Sponsors: "handshake",
  Committee: "clipboard",
  Contact: "mail",
  About: "users",
  Events: "trophy",
  Media: "camera",
  Achievements: "medal",
  "Case Studies": "book",
};

function Panel({ title, children }) {
  return (
    <div className="surface p-4">
      <h3 className="mb-3 text-lg font-extrabold text-ink dark:text-white">
        {title}
      </h3>
      {children}
    </div>
  );
}

export default function Sidebar() {
  return (
    <aside className="hidden w-64 shrink-0 lg:block">
      <div className="sticky top-20 space-y-6 py-6 pr-2">

        {/* Quick navigation */}
        <Panel title="Explore">
          <ul className="space-y-1">
            {[
              ...navLinks,
              { label: "Committee", to: "/committee" },
              { label: "Sponsors", to: "/sponsors" },
              { label: "Contact", to: "/contact" },
            ].map((l) => (
              <li key={l.to}>
                <Link
                  to={l.to}
                  className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold text-ink transition hover:bg-brand hover:text-white dark:text-slate-200 dark:hover:bg-brand-600"
                >
                  <Icon
                    name={navIcon[l.label]}
                    className="h-5 w-5 shrink-0"
                  />
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </Panel>

        {/* Section Wars snapshot */}
        <Panel title="Section Wars">
          <ul className="space-y-2">
            {standings.slice(0, 5).map((row) => (
              <li
                key={row.pos}
                className="flex items-center gap-2 text-sm"
              >
                <span className="w-4 text-center font-bold text-gray-400">
                  {row.pos}
                </span>

                <Crest
                  abbr={row.team.replace(/\s/g, "").slice(0, 3).toUpperCase()}
                  size={22}
                />

                <span className="flex-1 truncate font-medium text-ink dark:text-slate-200">
                  {row.team}
                </span>

                <span className="font-display font-bold text-ink dark:text-white">
                  {row.pts}
                </span>
              </li>
            ))}
          </ul>
        </Panel>

        {/* Upcoming events */}
        <Panel title="Upcoming">
          <ul className="space-y-2">
            {calendarItems.slice(0, 4).map((item) => (
              <li key={item.id}>
                <Link
                  to="/events"
                  className="flex items-center justify-between text-sm transition hover:text-brand-600 dark:hover:text-gold"
                >
                  <span className="font-semibold text-ink dark:text-slate-200">
                    {item.title}
                  </span>

                  <span className="text-xs text-gray-400">
                    {item.when}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Get in touch">
          <SocialLinks />
          <div className="mt-3 text-sm text-gray-600 dark:text-slate-300">
            <SecretaryContact />
          </div>
        </Panel>
      </div>
    </aside>
  );
}
