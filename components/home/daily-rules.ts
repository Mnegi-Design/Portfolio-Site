export const dayMs = 86_400_000;

export function utcDay(time: number) {
  return new Date(time).toISOString().slice(0, 10);
}

export function dailyChallenge(search: string, today: string) {
  const params = new URLSearchParams(search);
  const day = params.get("daily");
  const score = params.get("score");
  if (!day || !/^\d{4}-\d{2}-\d{2}$/.test(day) || day > today ||
    !Number.isFinite(Date.parse(day)) || utcDay(Date.parse(day)) !== day) return null;
  const current = params.get("v") === "2";
  const goal = score && /^\d{1,15}$/.test(score) && (!current || Number(score) <= maxDailyScore) ? Number(score) : undefined;
  return current ? { day, goal, current } : { day, goal };
}

// The date fixes every draw, including a separate seed for the endless Blitz sequence.
export function dailyPuzzles(day: string) {
  let cursor = Date.parse(day) / dayMs;
  function draw(limit: number) {
    cursor = (Math.imul(cursor, 1664525) + 1013904223) >>> 0;
    return Math.floor(cursor / 2 ** 32 * limit);
  }
  // Warm up so nearby days don't begin with the same color.
  draw(1);
  draw(1);
  const precision = () => ({ index: draw(5), variant: draw(12) });
  const hue = draw(3) + 2;
  const pixel = draw(5) + 3;
  return {
    hue, variant: draw(2), hueTile: draw(hue === 4 ? 25 : 16),
    pixel, pixelTile: draw(pixel === 7 ? 25 : 16),
    scene: draw(3), shuffleSeed: draw(2 ** 32),
    snap: precision(), classic: precision(), memory: precision(), moving: precision(),
    blitz: draw(36 ** 6).toString(36).padStart(6, "0"),
  };
}

export function shuffleOrder(count: number, seed: number) {
  // A single cycle always takes count - 1 swaps to solve.
  const order = Array.from({ length: count }, (_, i) => i + 1);
  for (let i = count - 1; i > 0; i--) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    const j = Math.floor(seed / 2 ** 32 * i);
    [order[i], order[j]] = [order[j], order[i]];
  }
  return order;
}

export function shufflePoints(count: number, moves: number) {
  return Math.max(0, 200 - Math.max(0, moves - (count - 1)) * 20);
}

export type DailyRecord = { day: string; best: number; streak: number };

export function parseRecord(raw: string | null): DailyRecord | null {
  if (!raw) return null;
  try {
    const record = JSON.parse(raw);
    if (typeof record?.day === "string" && /^\d{4}-\d{2}-\d{2}$/.test(record.day) &&
      Number.isSafeInteger(record.best) && record.best >= 0 &&
      Number.isSafeInteger(record.streak) && record.streak > 0) return record;
  } catch { /* Ignore damaged local data. */ }
  return null;
}

export function dailyStreak(previous: DailyRecord | null, today: string) {
  if (!previous) return 0;
  const gap = Date.parse(today) - Date.parse(previous.day);
  return gap === 0 || gap === dayMs ? previous.streak : 0;
}

export function finishDaily(previous: DailyRecord | null, day: string, score: number, today: string) {
  if (day !== today) return previous;
  if (previous?.day === day) return { ...previous, best: Math.max(previous.best, score) };
  return { day, best: score, streak: dailyStreak(previous, today) + 1 };
}

export const maxDailyScore = 200 + 220 + 6 * 240;

export function dailyResult(scores: number[]) {
  let chain = 0;
  let longest = 0;
  let perfect = 0;
  let total = 0;
  const awards = scores.map(base => {
    if (base === 200) perfect++;
    chain = base === 200 ? chain + 1 : 0;
    longest = Math.max(longest, chain);
    const points = base + (chain >= 3 ? 40 : chain === 2 ? 20 : 0);
    total += points;
    return points;
  });
  const title = perfect === 8 ? "Perfect Prism" : longest >= 4 ? "Streak Star" :
    perfect >= 3 ? "Sharp Eye" : total >= 800 ? "Pixel Scout" : "Trailblazer";
  return { awards, total, perfect, longest, chain, title };
}

export type Power = "eye" | "retry" | "magnet" | "freeze";
export const charges = 3;
export function canSpend(used: Power[], power: Power) {
  return used.length < charges && !used.includes(power);
}
