import { institute, socials } from "../data";
import Icon from "./Icon";

export default function SocialLinks({ className = "" }) {
  const links = [
    ...socials.map((s) => ({ ...s, icon: s.platform })),
    { label: "Email", icon: "mail", url: `mailto:${institute.email}` },
  ];

  return (
    <ul className={`flex flex-wrap gap-2 ${className}`}>
      {links.map((s) => (
        <li key={s.label}>
          <a
            href={s.url}
            aria-label={s.label}
            {...(s.icon === "mail" ? {} : { target: "_blank", rel: "noopener noreferrer" })}
            className="grid h-11 w-11 place-items-center rounded-md bg-brand text-white ring-1 ring-white/20 transition hover:bg-gold hover:text-brand"
          >
            <Icon name={s.icon} className="h-5 w-5" />
          </a>
        </li>
      ))}
    </ul>
  );
}
