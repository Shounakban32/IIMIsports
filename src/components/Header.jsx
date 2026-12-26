import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { institute, isNavActive, navTree } from "../data";
import Logo from "./Logo";
import Icon from "./Icon";
import ThemeToggle from "./ThemeToggle";

function DesktopNavItem({ item, hovered, setHovered, pathname }) {
  const active = isNavActive(item, pathname);

  return (
    <div
      className="relative"
      onMouseEnter={() => setHovered(item.children ? item.label : "")}
      onMouseLeave={() => setHovered("")}
    >
      <div className="flex items-center">
        <NavLink
          to={item.to}
          className={`relative whitespace-nowrap rounded-md px-2.5 py-2 text-[0.95rem] font-semibold transition after:absolute after:inset-x-2.5 after:bottom-0.5 after:h-0.5 after:rounded-full after:bg-gold after:transition-transform after:duration-300 ${
            active
              ? "text-white after:scale-x-100"
              : "text-white/75 hover:text-white after:scale-x-0 hover:after:scale-x-100"
          }`}
          end={item.to === "/"}
          onFocus={() => setHovered(item.children ? item.label : "")}
        >
          {item.label}
        </NavLink>

        {item.children && (
          <button
            type="button"
            aria-label={`Open ${item.label} menu`}
            className={`rounded-md p-1 text-white/70 transition hover:bg-white/10 hover:text-white ${
              hovered === item.label ? "rotate-180" : ""
            }`}
            onClick={() =>
              setHovered((current) => (current === item.label ? "" : item.label))
            }
          >
            <Icon name="chevronDown" className="h-4 w-4" />
          </button>
        )}
      </div>

      {item.children && hovered === item.label && (
        <div className="absolute left-0 top-full z-50 mt-3 min-w-72 overflow-hidden rounded-2xl bg-white p-2 shadow-2xl ring-1 ring-black/5 dark:bg-surface dark:ring-white/10">
          {item.children.map((child) => (
            <Link
              key={child.to}
              to={child.to}
              className="block rounded-xl px-4 py-3 text-sm font-semibold text-ink transition hover:bg-brand hover:text-white dark:text-slate-100 dark:hover:bg-brand-600"
            >
              {child.label}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const [hovered, setHovered] = useState("");
  const [expandedGroups, setExpandedGroups] = useState({});
  const { pathname } = useLocation();

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const showInventory = institute.inventoryFormUrl && institute.inventoryFormUrl !== "#";

  return (
    <header className="sticky top-0 z-50 bg-brand text-white shadow-lg backdrop-blur">
      <div className="mx-auto flex h-20 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
        <NavLink to="/" className="flex shrink-0 items-center gap-3 py-3">
          <Logo
            className="h-10 w-auto shrink-0 rounded-md sm:h-12"
            alt=""
          />

          <span className="font-display text-base font-extrabold leading-none sm:text-xl">
            IIM Indore <span className="text-gradient">Sports</span>
          </span>
        </NavLink>

        <nav className="ml-2 hidden items-center gap-1 xl:flex">
          {navTree.map((item) => (
            <DesktopNavItem
              key={item.label}
              item={item}
              hovered={hovered}
              setHovered={setHovered}
              pathname={pathname}
            />
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1.5">
          <ThemeToggle />

          {showInventory ? (
            <a
              href={institute.inventoryFormUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden items-center gap-1.5 rounded-md bg-gold px-4 py-2 text-sm font-bold text-brand transition hover:-translate-y-0.5 hover:brightness-105 sm:inline-flex"
            >
              <Icon name="clipboard" className="h-4 w-4" />
              Inventory
            </a>
          ) : (
            <Link
              to="/committee"
              className="hidden items-center gap-1.5 rounded-md bg-gold px-4 py-2 text-sm font-bold text-brand transition hover:-translate-y-0.5 hover:brightness-105 sm:inline-flex"
            >
              <Icon name="users" className="h-4 w-4" />
              Committee
            </Link>
          )}

          <button
            type="button"
            className="inline-flex rounded-md p-2 text-white transition hover:bg-white/10 xl:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            {open ? (
              <Icon name="close" className="h-6 w-6" />
            ) : (
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              >
                <path d="M3 12h18M3 6h18M3 18h18" />
              </svg>
            )}
          </button>
        </div>
      </div>

      <nav
        className={`overflow-hidden border-white/10 bg-brand-700 transition-[max-height] duration-300 ease-out xl:hidden ${
          open ? "max-h-[calc(100svh-5rem)] overflow-y-auto border-t" : "max-h-0"
        }`}
      >
        <div className="space-y-1 px-4 py-3">
          {navTree.map((item) => {
            const active = isNavActive(item, pathname);
            const expanded = expandedGroups[item.label];

            return (
              <div key={item.label} className="rounded-xl bg-white/5">
                <div className="flex items-center">
                  <NavLink
                    to={item.to}
                    end={item.to === "/"}
                    onClick={() => setOpen(false)}
                    className={`flex-1 rounded-xl px-3 py-3 text-base font-semibold transition ${
                      active
                        ? "bg-white/15 text-white"
                        : "text-white/90 hover:bg-white/10"
                    }`}
                  >
                    {item.label}
                  </NavLink>

                  {item.children && (
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedGroups((current) => ({
                          ...current,
                          [item.label]: !current[item.label],
                        }))
                      }
                      className={`mr-1 rounded-lg p-2 text-white/80 transition hover:bg-white/10 ${
                        expanded ? "rotate-180" : ""
                      }`}
                      aria-label={`Toggle ${item.label} submenu`}
                    >
                      <Icon name="chevronDown" className="h-5 w-5" />
                    </button>
                  )}
                </div>

                {item.children && expanded && (
                  <div className="space-y-1 px-2 pb-2">
                    {item.children.map((child) => (
                      <Link
                        key={child.to}
                        to={child.to}
                        onClick={() => setOpen(false)}
                        className="block rounded-lg px-3 py-2 text-sm font-semibold text-white/85 transition hover:bg-white/10 hover:text-white"
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            <Link
              to="/contact"
              onClick={() => setOpen(false)}
              className="flex items-center justify-center gap-2 rounded-md border border-white/20 px-3 py-2.5 text-base font-bold text-white"
            >
              <Icon name="mail" className="h-4 w-4" />
              Contact
            </Link>

            {showInventory ? (
              <a
                href={institute.inventoryFormUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 rounded-md bg-gold px-3 py-2.5 text-base font-bold text-brand"
              >
                <Icon name="clipboard" className="h-4 w-4" />
                Inventory
              </a>
            ) : (
              <Link
                to="/committee"
                onClick={() => setOpen(false)}
                className="flex items-center justify-center gap-2 rounded-md bg-gold px-3 py-2.5 text-base font-bold text-brand"
              >
                <Icon name="users" className="h-4 w-4" />
                Committee
              </Link>
            )}
          </div>
        </div>
      </nav>
    </header>
  );
}
