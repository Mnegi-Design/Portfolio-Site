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
