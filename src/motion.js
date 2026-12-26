import { useEffect, useRef, useState } from "react";

export const prefersStill = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// True once the element has been on screen.
export function useSeen(threshold = 0.35) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold },
    );
    if (ref.current) io.observe(ref.current);
    return () => io.disconnect();
  }, [threshold]);

  return [ref, seen];
}

// One burst of paper confetti from a point on the screen. An open <dialog>
// sits in the browser's top layer, so pass it as `host` to stay visible.
export function confetti(x, y, host = document.body) {
  if (prefersStill()) return;
  const canvas = document.createElement("canvas");
  canvas.className = "confetti";
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  host.append(canvas);
  const ctx = canvas.getContext("2d");
  const colours = ["#f5b301", "#f3f6ff", "#1d4fbf", "#b3402a"];
  const bits = Array.from({ length: 130 }, (_, i) => {
    const angle = -Math.PI / 2 + (Math.random() - 0.5) * 2.1;
    const speed = 7 + Math.random() * 13;
    return {
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      w: 5 + Math.random() * 6,
      turn: Math.random() * 6,
      colour: colours[i % colours.length],
    };
  });
  const start = performance.now();
  const tick = (now) => {
    const t = now - start;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.globalAlpha = Math.min(1, (2400 - t) / 600);
    bits.forEach((b) => {
      b.vy += 0.36;
      b.vx *= 0.985;
      b.vy *= 0.985;
      b.x += b.vx;
      b.y += b.vy;
      b.turn += 0.16;
      ctx.save();
      ctx.translate(b.x, b.y);
      ctx.rotate(b.turn);
      ctx.scale(1, Math.cos(b.turn * 1.7));
      ctx.fillStyle = b.colour;
      ctx.fillRect(-b.w / 2, -b.w / 3, b.w, b.w / 1.5);
      ctx.restore();
    });
    if (t < 2350) requestAnimationFrame(tick);
    else canvas.remove();
  };
  requestAnimationFrame(tick);
}
