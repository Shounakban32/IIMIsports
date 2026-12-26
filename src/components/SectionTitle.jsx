import { Link } from "react-router-dom";
import Icon from "./Icon";

// Reusable section heading with an optional "see more" link.
export default function SectionTitle({
  title,
  to,
  linkText,
}) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <h2 className="flex items-center gap-3 text-3xl font-extrabold text-ink sm:text-4xl dark:text-white">
        {title}
      </h2>

      {to && (
        <Link
          to={to}
          className="group inline-flex shrink-0 items-center gap-1 text-sm font-bold text-brand-600 hover:underline dark:text-gold"
        >
          {linkText || "View all"}

          <Icon
            name="arrowRight"
            className="h-4 w-4 transition group-hover:translate-x-0.5"
          />
        </Link>
      )}
    </div>
  );
}