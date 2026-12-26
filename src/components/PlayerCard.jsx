import { imageFallback, imageOf } from "../data";
import { prefersStill } from "../motion";

// Collectible-style card that tips towards the pointer.
export default function PlayerCard({ member }) {
  const tilt = (e) => {
    if (e.pointerType !== "mouse" || prefersStill()) return;
    const box = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - box.left) / box.width;
    const y = (e.clientY - box.top) / box.height;
    const { style } = e.currentTarget;
    style.setProperty("--ry", `${(x - 0.5) * 22}deg`);
    style.setProperty("--rx", `${(0.5 - y) * 18}deg`);
    style.setProperty("--mx", `${x * 100}%`);
    style.setProperty("--my", `${y * 100}%`);
  };

  const rest = (e) => {
    e.currentTarget.style.setProperty("--ry", "0deg");
    e.currentTarget.style.setProperty("--rx", "0deg");
  };

  return (
    <article className="player" onPointerMove={tilt} onPointerLeave={rest}>
      <img
        src={imageOf(member, 320, 360)}
        onError={imageFallback(member, 320, 360)}
        alt=""
        width={320}
        height={360}
        loading="lazy"
        className="aspect-[4/4.500] w-full object-cover"
      />
      <div className="border-t-4 border-gold px-4 pb-5 pt-3">
        <h3 className="text-xl font-extrabold">{member.name}</h3>
        <p className="mt-0.5 text-sm text-white/75">{member.role}</p>
      </div>
    </article>
  );
}
