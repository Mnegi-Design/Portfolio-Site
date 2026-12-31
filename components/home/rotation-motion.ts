// Use the closest equivalent orientation, even after multiple full turns.
export function delta(turn: number, period = 360) {
  return turn - period * Math.round(turn / period);
}

export function attract(angle: number, target: number, period: number) {
  const gap = delta(target - angle, period);
  const distance = Math.abs(gap);
  if (distance <= 3) return angle + gap;
  // Ease out of the detent without changing the underlying pointer position.
  if (distance >= 9) return angle;
  return angle + Math.sign(gap) * 3 * ((9 - distance) / 6) ** 2;
}

export type Sample = { angle: number; time: number };

// Average a short window of unwrapped angles. A pause before lifting stops a flick.
export function velocity(samples: Sample[], angle: number, time: number) {
  samples.push({ angle, time });
  while (samples.length > 1 && time - samples[0].time > 75) samples.shift();
  const elapsed = time - samples[0].time;
  return (angle - samples[0].angle) / Math.max(16, elapsed);
}

export function coast(speed: number) {
  const magnitude = Math.abs(speed);
  if (magnitude < .32) return null;
  const duration = Math.min(540, 100 + magnitude * 300);
  const distance = Math.sign(speed) * Math.min(1.5, magnitude) * duration / 3;
  // Integrate a quadratic falloff by elapsed time, independent of display refresh rate.
  return { duration, travel: (ms: number) => distance * (1 - (1 - Math.min(1, ms / duration)) ** 3) };
}

export function targetSpeed(index: number) {
  return 24 + index * 10;
}

// Each round's existing challenge letter also determines its direction and turns.
// Evaluate by elapsed time so a skipped frame doesn't change the course.
export function targetCourse(index: number, variant: number) {
  const speed = targetSpeed(index);
  const ramp = .18;
  const legs = Array.from({ length: 6 }, (_, i) => {
    const duration = 2.6 + ((variant * 7 + index * 11 + i * i * 3 + i * 5) % 17) * .13 - index * .17;
    const rate = (variant + i) % 2 ? speed : -speed;
    return { duration, rate, distance: rate * (duration - ramp) };
  });
  const cycle = legs.reduce((sum, leg) => sum + leg.duration, 0);
  const travel = legs.reduce((sum, leg) => sum + leg.distance, 0);

  return (elapsedMs: number) => {
    const seconds = elapsedMs / 1000;
    // Derive both values from the same count. Floating-point modulo can otherwise
    // repeat the previous cycle's distance for one frame at a boundary.
    const completed = Math.floor(seconds / cycle);
    let offset = completed * travel;
    let t = Math.max(0, seconds - completed * cycle);
    for (const { duration, rate, distance } of legs) {
      if (t < duration) {
        const left = duration - t;
        // Integrate the speed ramps on both sides of a reversal.
        if (t < ramp) return offset + rate * t * t / (2 * ramp);
        if (left < ramp) return offset + distance - rate * left * left / (2 * ramp);
        return offset + rate * (t - ramp / 2);
      }
      offset += distance;
      t -= duration;
    }
    return offset;
  };
}
