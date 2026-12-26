import { useEffect, useRef } from "react";

// A ball that rolls along the top edge as the page is read.
export default function ScrollProgress() {
  const track = useRef(null);
  const ball = useRef(null);

  useEffect(() => {
    let raf = 0;

    const update = () => {
      raf = 0;
      const el = document.documentElement;
      const max = el.scrollHeight - el.clientHeight;
      const done = max > 0 ? el.scrollTop / max : 0;
      const x = done * (el.clientWidth - 18);
      track.current.style.transform = `scaleX(${done})`;
      ball.current.style.transform = `translateX(${x}px) rotate(${(x / 9) * 57.3}deg)`;
      ball.current.style.opacity = done > 0.004 ? 1 : 0;
    };

    const request = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    return () => {
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", request);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[18px]" aria-hidden="true">
      <div ref={track} className="h-[3px] origin-left bg-gold" />
      <svg ref={ball} viewBox="0 0 20 20" className="absolute left-0 top-0 h-[18px] w-[18px]">
        <circle cx="10" cy="10" r="9" fill="#f3f6ff" stroke="#071a52" strokeWidth="1.5" />
        <path d="M10 6l4 3-1.500 4.500h-5L6 9Z" fill="#071a52" />
        <path d="M10 6V1M14 9l5-1.500M12.500 13.500l3 4M7.500 13.500l-3 4M6 9 1 7.500" stroke="#071a52" strokeWidth="1.300" />
      </svg>
    </div>
  );
}
