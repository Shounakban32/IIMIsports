// The game at each ground: its name, how to play it and what earns a medal.
// `medals` are the scores for bronze, silver and gold.
export const GAMES = {
  football: {
    title: "Penalty shootout",
    how: "Press once to fix the direction and again to fix the height. Five shots, one keeper.",
    action: "Shoot",
    unit: "goals",
    medals: [2, 3, 4],
  },
  cricket: {
    title: "Bat for an over",
    how: "Swing when the shrinking ring meets the inner ring. The closer you are, the further the ball goes.",
    action: "Swing",
    unit: "runs",
    medals: [8, 16, 24],
  },
  basketball: {
    title: "Five-spot shootout",
    how: "Release the ball while the marker is inside the gold zone. The zone shrinks as you go.",
    action: "Release",
    unit: "baskets",
    medals: [2, 3, 5],
  },
  tennis: {
    title: "Keep the rally going",
    how: "Move to the ring and swing as it closes. Three misses and you are out.",
    action: "Swing",
    move: true,
    unit: "returns",
    medals: [4, 9, 16],
  },
  badminton: {
    title: "Keep the rally going",
    how: "Move to the ring and swing as it closes. Three misses and you are out.",
    action: "Swing",
    move: true,
    unit: "returns",
    medals: [4, 9, 16],
  },
  "table-tennis": {
    title: "Fast hands",
    how: "Move to the ring and swing as it closes. It speeds up quickly. Three misses and you are out.",
    action: "Swing",
    move: true,
    unit: "returns",
    medals: [5, 11, 18],
  },
  volleyball: {
    title: "Beat the block",
    how: "Hold left or right to aim away from the blockers, then hit when the ring closes.",
    action: "Spike",
    move: true,
    unit: "points",
    medals: [2, 3, 5],
  },
  throwball: {
    title: "Catch everything",
    how: "Run to the ring before the ball lands. You catch it by being there.",
    move: true,
    free: true,
    unit: "catches",
    medals: [4, 6, 8],
  },
  frisbee: {
    title: "Lead your runner",
    how: "The disc takes a second to arrive. Throw early, so your teammate reaches the ring with it.",
    action: "Throw",
    unit: "catches",
    medals: [2, 3, 5],
  },
  swimming: {
    title: "One-length race",
    how: "Press left and right in turn, as fast as you can. Pressing the same side twice slows you down.",
    strokes: true,
    unit: "place",
    medals: [3, 2, 1],
    low: true,
  },
  snooker: {
    title: "Pot the ball",
    how: "The aiming line sways. Play when it lines the blue ball up with the marked pocket.",
    action: "Play",
    unit: "pots",
    medals: [2, 3, 5],
  },
  chess: {
    title: "Find the checkmate",
    how: "You are White. Pick the one move that ends the game. Three puzzles.",
    choices: true,
    unit: "solved",
    medals: [1, 2, 3],
  },
};

export function medalFor(slug, score) {
  const { medals, low } = GAMES[slug];
  const reached = medals.filter((m) => (low ? score <= m : score >= m)).length;
  return ["", "bronze", "silver", "gold"][reached];
}
