export const BLITZ_MS = 30_000;

export function blitzChallenge(search: string) {
  const params = new URLSearchParams(search);
  const seed = params.get("blitz");
  const score = params.get("score");
  if (!seed || !/^[a-z0-9]{6}$/.test(seed) || !score || !/^\d{1,15}$/.test(score)) return null;
  return { seed, goal: Number(score) };
}

// One short seed replays any number of turns, including extra time earned by a friend.
function next(cursor: number) {
  return (Math.imul(cursor, 1664525) + 1013904223) >>> 0;
}

export function startBlitz(seed: string) {
  return {
    seed, cursor: next(parseInt(seed, 36)), score: 0, turns: 0, perfect: 0,
    streak: 0, longest: 0, multiplier: 1, award: 0, error: 0,
  };
}

export type BlitzRun = ReturnType<typeof startBlitz>;

export function blitzTurn(run: BlitzRun, shapes: number) {
  return { index: run.turns % shapes, variant: Math.floor(run.cursor / 2 ** 32 * 12) };
}

export function scoreBlitz(run: BlitzRun, error: number, daily = false) {
  const perfect = error <= 2;
  const streak = perfect ? run.streak + 1 : 0;
  const multiplier = daily ? 1 : 1 + Math.min(4, Math.floor(streak / 2)) / 2;
  // Even the smallest starting offset is 18°. Repeatedly tapping Lock earns nothing.
  const accuracy = Math.max(0, 200 - Math.max(0, error - 2) * 20);
  // Four precise locks fill the daily stage. Only the cross-stage streak adds a multiplier.
  const award = daily ? Math.min(200 - run.score, accuracy / 4) : accuracy * multiplier;
  return {
    seed: run.seed, cursor: next(run.cursor), score: run.score + award, turns: run.turns + 1,
    perfect: run.perfect + Number(perfect), streak, longest: Math.max(run.longest, streak),
    multiplier, award, error,
  };
}
