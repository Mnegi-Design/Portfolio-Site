import assert from "node:assert/strict";
import test from "node:test";
import { targetCourse, targetSpeed } from "../components/home/rotation-motion.ts";

test("every moving target reverses smoothly and stays within its round's speed limit", () => {
  for (let round = 0; round < 5; round++) {
    const speed = targetSpeed(round);
    if (round) assert.ok(speed > targetSpeed(round - 1));
    for (let variant = 0; variant < 12; variant++) {
      const position = targetCourse(round, variant);
      let clockwise = false;
      let counterclockwise = false;
      let previous = position(0);
      // Include repeated cycles and exact decimal boundaries (e.g. 58.950 seconds).
      for (let ms = 10; ms <= 60000; ms += 10) {
        const current = position(ms);
        const rate = (current - previous) * 100;
        assert.ok(Math.abs(rate) <= speed + 1e-6);
        clockwise ||= rate > 0;
        counterclockwise ||= rate < 0;
        previous = current;
      }
      assert.ok(clockwise && counterclockwise);
    }
  }
});

test("a friend sees the same path across different refresh rates", () => {
  const original = targetCourse(1, 7);
  for (const hz of [30, 60, 90, 120, 144]) {
    const replay = targetCourse(1, 7);
    let elapsed = 0;
    for (let frame = 1; frame <= hz * 60; frame++) {
      elapsed += 1000 / hz;
      const angle = replay(elapsed);
      if (frame % hz === 0) assert.ok(Math.abs(angle - original(frame / hz * 1000)) < 1e-6);
    }
  }
});
