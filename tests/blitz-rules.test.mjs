import assert from "node:assert/strict";
import test from "node:test";
import { BLITZ_MS, blitzChallenge, blitzTurn, scoreBlitz, startBlitz } from "../components/home/blitz-rules.ts";

test("perfect hits grow a capped combo and a miss breaks it", () => {
  assert.equal(BLITZ_MS, 30000);
  let run = startBlitz("az82j2");
  const awards = [200, 300, 300, 400, 400, 500, 500, 600, 600];
  for (const [i, points] of awards.entries()) {
    run = scoreBlitz(run, i % 3);
    assert.equal(run.award, points);
  }
  run = scoreBlitz(run, 9);
  assert.equal(run.award, 60);
  assert.equal(run.streak, 0);
  assert.equal(run.multiplier, 1);
  run = scoreBlitz(run, 0);
  assert.equal(run.award, 200);
  assert.equal(run.score, 4060);
  assert.equal(run.longest, 9);
  assert.equal(run.perfect, 10);
  assert.equal(run.turns, 11);
  assert.equal(scoreBlitz(run, 18).award, 0);
});

test("different scores and extra time never change the shared sequence", () => {
  const challenge = blitzChallenge("?blitz=00bk7g&score=4060");
  assert.deepEqual(challenge, { seed: "00bk7g", goal: 4060 });
  let player = startBlitz("00bk7g");
  let friend = startBlitz(challenge.seed);
  const seen = new Set();
  for (let i = 0; i < 200; i++) {
    const turn = blitzTurn(player, 5);
    assert.deepEqual(turn, blitzTurn(friend, 5));
    assert.ok(turn.index >= 0 && turn.index < 5 && turn.variant >= 0 && turn.variant < 12);
    seen.add(turn.variant);
    player = scoreBlitz(player, 2);
    friend = scoreBlitz(friend, 22);
  }
  assert.equal(seen.size, 12);
});

test("standalone and malformed links cannot set a challenge goal", () => {
  assert.equal(blitzChallenge("?blitz=abcdef&score=0").goal, 0);
  for (const link of ["?blitz=1", "?turn=ADHFL&score=900", "?blitz=abcd&score=500",
    "?blitz=abcdef&score=-1", "?blitz=abcdef&score=1.5", "?blitz=abcdef&score=9999999999999999"]) {
    assert.equal(blitzChallenge(link), null);
  }
});

test("daily Blitz gives partial credit and caps the stage at 200 without changing solo combos", () => {
  let daily = startBlitz("z120ab");
  let solo = daily;
  for (const [index, error] of [18, 9, 2, 0, 1, 0].entries()) {
    daily = scoreBlitz(daily, error, true);
    solo = scoreBlitz(solo, error);
    assert.equal(daily.score, [0, 15, 65, 115, 165, 200][index]);
    assert.equal(daily.multiplier, 1);
    assert.deepEqual(blitzTurn(daily, 5), blitzTurn(solo, 5));
  }
  assert.equal(daily.award, 35);
  assert.ok(solo.score > 1000);
  assert.equal(scoreBlitz(daily, 0, true).score, 200);
});
