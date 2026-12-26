import { useState, useEffect, useCallback, useRef } from "react";
import { Link } from "react-router-dom";
import { slides, imageFallback, imageOf } from "../data";
import Icon from "./Icon";

export default function Carousel() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = slides.length;
  const timer = useRef(null);

  const go = useCallback(
    (next) => setIndex(() => (next + count) % count),
    [count]
  );

  // Autoplay — pauses on hover/focus, resets whenever the index changes.
  // Skips when there's nothing to rotate (0 or 1 slides).
  useEffect(() => {
    if (paused || count < 2) return;

    timer.current = setTimeout(() => go(index + 1), 5000);

    return () => clearTimeout(timer.current);
  }, [index, paused, go, count]);

  // Nothing to show if the slides list is empty.
  if (!count) return null;

  const active = slides[index];

  return (
    <section className="py-6">
      <div className="mb-4 flex items-end justify-between">
        <h2 className="flex items-center gap-3 text-3xl font-extrabold text-ink sm:text-4xl dark:text-white">
          Featured
        </h2>

        {/* View More + routes to the active slide's nav section */}
        <Link
          to={active.href}
          className="group inline-flex items-center gap-1 text-sm font-bold text-brand-600 hover:underline dark:text-gold"
        >
          View more in {active.section}
          <Icon
            name="arrowRight"
            className="h-4 w-4 transition group-hover:translate-x-0.5"
          />
        </Link>
      </div>

      <div
        className="group/carousel relative overflow-hidden rounded-2xl shadow-lg ring-1 ring-black/5 dark:ring-white/10"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        onFocusCapture={() => setPaused(true)}
        onBlurCapture={() => setPaused(false)}
      >
        {/* Track */}
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {slides.map((s) => (
            <Link
              key={s.id}
              to={s.href}
              className="relative block w-full shrink-0"
              aria-label={s.title}
            >
              <img
                src={imageOf(s, 1040, 585)}
                onError={imageFallback(s, 1040, 585)}
                alt=""
                width={1040}
                height={585}
                className="aspect-[4/3] w-full object-cover transition duration-700 group-hover/carousel:scale-[1.03] sm:aspect-[16/9] lg:aspect-[2/1]"
                loading={s.id === 1 ? "eager" : "lazy"}
              />

              {/* Gradient + caption */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />

              <div className="absolute inset-x-0 bottom-0 p-3 sm:p-6 lg:p-8">
                <span className="inline-block rounded bg-accent px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-brand sm:py-1 sm:text-xs">
                  {s.tag}
                </span>

                <h3 className="mt-2 line-clamp-2 max-w-2xl text-base font-extrabold leading-tight text-white sm:mt-3 sm:text-2xl lg:text-3xl">
                  {s.title}
                </h3>

                <p className="mt-1 line-clamp-2 max-w-xl text-xs text-white/80 sm:mt-2 sm:text-sm lg:text-base">
                  {s.desc}
                </p>

                <span className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-accent sm:mt-3 sm:text-sm">
                  Read story
                  <Icon name="arrowRight" className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>

        {/* Prev / Next / Dots — only when there's more than one slide */}
        {count > 1 && (
          <>
            <button
              onClick={() => go(index - 1)}
              aria-label="Previous slide"
              className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-black/40 text-white backdrop-blur transition hover:bg-black/70 sm:opacity-0 sm:group-hover/carousel:opacity-100"
            >
              <Icon
                name="arrowRight"
                className="h-5 w-5 rotate-180"
                strokeWidth={2}
              />
            </button>

            <button
              onClick={() => go(index + 1)}
              aria-label="Next slide"
              className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 cursor-pointer place-items-center rounded-full bg-black/40 text-white backdrop-blur transition hover:bg-black/70 sm:opacity-0 sm:group-hover/carousel:opacity-100"
            >
              <Icon
                name="arrowRight"
                className="h-5 w-5"
                strokeWidth={2}
              />
            </button>

            <div className="absolute bottom-4 right-5 flex gap-2">
              {slides.map((s, i) => (
                <button
                  key={s.id}
                  onClick={() => setIndex(i)}
                  aria-label={`Go to slide ${i + 1}`}
                  aria-current={i === index}
                  className={`h-2 cursor-pointer rounded-full transition-all ${
                    i === index
                      ? "w-6 bg-accent"
                      : "w-2 bg-white/60 hover:bg-white"
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
