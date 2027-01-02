import assert from "node:assert/strict";
import test from "node:test";
import {
  canSpend, dailyResult, maxDailyScore, dailyChallenge, dailyPuzzles, dailyStreak, dayMs, finishDaily, parseRecord, shuffleOrder, shufflePoints, utcDay,
} from "../components/home/daily-rules.ts";

test("a shared link keeps the original UTC puzzle and accepts a zero score", () => {
  const day = "2028-02-29";
  assert.equal(utcDay(Date.parse("2028-03-01T05:29:59+05:30")), day);
  const challenge = dailyChallenge("?daily=" + day + "&score=0", "2028-03-01");
  assert.deepEqual(challenge, { day, goal: 0 });
  assert.deepEqual(dailyPuzzles(challenge.day), dailyPuzzles(day));
  assert.notDeepEqual(dailyPuzzles(day), dailyPuzzles("2028-03-01"));
  for (const invalid of ["2028-02-30", "2028-03-02", "2028-1-1", "2028-14-01", ""]) {
    assert.equal(dailyChallenge("?daily=" + invalid, "2028-03-01"), null);
  }
  for (const bad of ["-3", "10.5", "1e5", "", "9999999999999999"]) {
    assert.deepEqual(dailyChallenge("?daily=" + day + "&score=" + bad, day), { day, goal: undefined });
  }
});

test("a year of daily puzzles stays in range with solvable gradients and distinct Blitz seeds", () => {
  const seeds = new Set();
  for (let i = 0; i < 366; i++) {
    const day = utcDay(Date.parse("2028-01-01") + i * dayMs);
    const p = dailyPuzzles(day);
    assert.deepEqual(p, dailyPuzzles(day));
    assert.match(p.blitz, /^[a-z0-9]{6}$/);
    seeds.add(p.blitz);
    for (const round of [p.snap, p.classic, p.memory, p.moving]) {
      assert.ok(round.index >= 0 && round.index < 5);
      assert.ok(round.variant >= 0 && round.variant < 12);
    }
    assert.ok(p.hueTile >= 0 && p.hueTile < [9, 9, 16, 16, 25][p.hue]);
    assert.ok(p.pixelTile >= 0 && p.pixelTile < [9, 9, 9, 16, 16, 16, 16, 25][p.pixel]);
    const count = [4, 5, 6][p.scene];
    const order = shuffleOrder(count, p.shuffleSeed);
    assert.deepEqual(order, shuffleOrder(count, p.shuffleSeed));
    let swaps = 0;
    for (let j = 0; j < count; j++) {
      const other = order.indexOf(j + 1);
      assert.ok(other >= 0);
      if (j !== other) {
        [order[j], order[other]] = [order[other], order[j]];
        swaps++;
      }
    }
    assert.equal(swaps, count - 1);
    assert.equal(shufflePoints(count, swaps), 200);
    assert.equal(shufflePoints(count, swaps + 2), 160);
    assert.equal(shufflePoints(count, swaps + 20), 0);
  }
  assert.equal(seeds.size, 366);
});

test("daily best and streak only advance for a current-day finish", () => {
  const start = "2027-12-31";
  const today = "2028-01-01";
  const first = finishDaily(null, start, 0, start);
  assert.equal(dailyStreak(first, today), 1);
  const second = finishDaily(first, today, 900, today);
  assert.deepEqual(second, { day: today, best: 900, streak: 2 });
  assert.deepEqual(finishDaily(second, today, 120, today), second);
  assert.deepEqual(finishDaily(second, start, 4000, today), second);
  assert.deepEqual(finishDaily(second, today, 1300, today), { ...second, best: 1300 });
  const later = "2028-01-03";
  assert.equal(dailyStreak(second, later), 0);
  assert.equal(finishDaily(second, later, 130, later).streak, 1);
  assert.deepEqual(parseRecord(JSON.stringify(second)), second);
  for (const broken of [null, "{", "null", "[]", '{"day":"2028-01-01","best":-1,"streak":4}']) {
    assert.equal(parseRecord(broken), null);
  }
});

test("perfect chains award 1.1× and 1.2×, reset on a miss and keep the max bounded", () => {
  const result = dailyResult([200, 200, 200, 195, 200, 0, 200, 200]);
  assert.deepEqual(result.awards, [200, 220, 240, 195, 200, 0, 200, 220]);
  assert.equal(result.longest, 3);
  assert.equal(result.chain, 2);
  assert.equal(result.perfect, 6);
  assert.equal(result.total, 1475);
  const perfect = dailyResult(Array(8).fill(200));
  assert.equal(perfect.total, maxDailyScore);
  assert.equal(maxDailyScore, 1860);
  assert.equal(perfect.title, "Perfect Prism");
});

test("three charges per run and no repeat power, even after a retry", () => {
  assert.equal(canSpend([], "eye"), true);
  assert.equal(canSpend(["eye"], "eye"), false);
  assert.equal(canSpend(["retry", "eye"], "retry"), false);
  assert.equal(canSpend(["retry", "eye"], "freeze"), true);
  assert.equal(canSpend(["retry", "eye", "magnet"], "freeze"), false);
});

test("new challenge targets respect the cap and old links retain their puzzle date", () => {
  const day = "2027-01-02";
  const link = "?daily=" + day + "&score=";
  assert.equal(dailyChallenge(link + "9999&v=2", day).goal, undefined);
  assert.deepEqual(dailyChallenge(link + "1860&v=2", day), { day, goal: 1860, current: true });
  assert.equal(dailyChallenge(link + "9999", day).day, day);
  assert.ok(!dailyChallenge(link + "9999", day).current);
});
