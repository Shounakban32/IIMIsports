// Six running-track lanes that sweep across the screen between pages.
export default function LaneWipe({ phase }) {
  return (
    <div className={`lanes ${phase ? `is-${phase}` : ""}`} aria-hidden="true">
      {[1, 2, 3, 4, 5, 6].map((lane) => (
        <i key={lane} data-lane={lane} />
      ))}
    </div>
  );
}
