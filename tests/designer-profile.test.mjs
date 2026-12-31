import assert from "node:assert/strict";
import test from "node:test";
import { designerProfile, mergeBest } from "../components/home/designer-profile.ts";

test("a completed zero unlocks the card, an empty history does not", () => {
  assert.equal(designerProfile({}), null);
  assert.equal(designerProfile({ blitz: 0 }).title, "Creative Explorer");
});

test("all eight game modes have their own specialty", () => {
  for (const [game, score, title] of [
    ["hue-hunt", 900, "Colour Wizard"], ["gradient-shuffle", 12, "Blend Master"],
    ["pixel-perfect", 2200, "Pixel Detective"], ["snap-to-perfect", 1000, "Grid Whisperer"],
    ["perfect-rotation", 1000, "Human Protractor"], ["memory-rotation", 1000, "Visual Archivist"],
    ["moving-target", 1000, "Motion Maestro"], ["blitz", 2000, "Speedster"],
  ]) {
    const profile = designerProfile({ [game]: score });
    assert.equal(profile.title, title);
    assert.equal(profile.results[0].strength, 1);
  }
});

test("fewer swaps win, point scores use their own scale, and Blitz is capped", () => {
  const scores = {};
  for (const moves of [19, 13, 20]) mergeBest(scores, "gradient-shuffle", moves);
  for (const pts of [835, 700]) mergeBest(scores, "hue-hunt", pts);
  assert.equal(designerProfile(scores).title, "Colour Wizard");
  mergeBest(scores, "gradient-shuffle", 12);
  assert.equal(designerProfile(scores).title, "Blend Master");
  mergeBest(scores, "blitz", 8000);
  assert.equal(designerProfile(scores).results[0].strength, 1);
  assert.equal(designerProfile(scores).results.length, 3);
});

test("balanced performance needs strengths in three different families", () => {
  const rotation = { "perfect-rotation": 950, "memory-rotation": 980, "moving-target": 960 };
  assert.equal(designerProfile(rotation).title, "Visual Archivist");
  assert.equal(designerProfile({ ...rotation, "snap-to-perfect": 900, "hue-hunt": 810 }).title, "Perfectionist");
});

test("invalid browser records never unlock a card", () => {
  const scores = {};
  for (const [game, score] of [["hue-hunt", 901], ["gradient-shuffle", 11], ["blitz", Infinity],
    ["pixel-perfect", NaN], ["perfect-rotation", -1], ["snap-to-perfect", 3.14]]) mergeBest(scores, game, score);
  assert.equal(designerProfile(scores), null);
});
