import { Link, useLocation } from "react-router-dom";
import { breadcrumbsForPath } from "../data";

export default function Breadcrumbs({ className = "" }) {
  const { pathname } = useLocation();
  const items = breadcrumbsForPath(pathname);

  if (items.length <= 1) return null;

  return (
    <nav
      aria-label="Breadcrumb"
      className={`flex flex-wrap items-center gap-2 text-xs font-semibold text-white/70 ${className}`.trim()}
    >
      {items.map((item, index) => {
        const last = index === items.length - 1;

        return (
          <span key={item.to} className="inline-flex items-center gap-2">
            {last ? (
              <span className="text-gold">{item.label}</span>
            ) : (
              <Link to={item.to} className="transition hover:text-white">
                {item.label}
              </Link>
            )}

            {!last && <span className="text-white/35">/</span>}
          </span>
        );
      })}
    </nav>
  );
}
