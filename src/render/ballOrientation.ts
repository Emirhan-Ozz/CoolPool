import type { AngularVelocity } from '@/physics/ball';

// The ball's three body axes in screen space, one after another: [x axis, y axis, z axis].
// Screen space: x right, y down, z into the table (the viewer looks along +z).
export type Orientation = number[];

export const identityOrientation = (): Orientation => [1, 0, 0, 0, 1, 0, 0, 0, 1];

function rotateAxis(o: Orientation, start: number, axis: number[], angle: number) {
  const [kx, ky, kz] = axis;
  const x = o[start];
  const y = o[start + 1];
  const z = o[start + 2];
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const along = (kx * x + ky * y + kz * z) * (1 - cos);
  o[start] = x * cos + (ky * z - kz * y) * sin + kx * along;
  o[start + 1] = y * cos + (kz * x - kx * z) * sin + ky * along;
  o[start + 2] = z * cos + (kx * y - ky * x) * sin + kz * along;
}

function normalizeAxes(o: Orientation) {
  const xLength = Math.hypot(o[0], o[1], o[2]);
  o[0] /= xLength;
  o[1] /= xLength;
  o[2] /= xLength;
  const along = o[0] * o[3] + o[1] * o[4] + o[2] * o[5];
  o[3] -= along * o[0];
  o[4] -= along * o[1];
  o[5] -= along * o[2];
  const yLength = Math.hypot(o[3], o[4], o[5]);
  o[3] /= yLength;
  o[4] /= yLength;
  o[5] /= yLength;
  o[6] = o[1] * o[5] - o[2] * o[4];
  o[7] = o[2] * o[3] - o[0] * o[5];
  o[8] = o[0] * o[4] - o[1] * o[3];
}

// The physics keeps spin with z pointing up out of the table; the screen's z points into it,
// so the x and y parts change sign.
export function turnBall(o: Orientation, spin: AngularVelocity, dt: number) {
  const axis = [-spin.x, -spin.y, spin.z];
  const speed = Math.hypot(axis[0], axis[1], axis[2]);
  if (speed * dt < 1e-6) return;
  const unit = axis.map((value) => value / speed);
  for (const start of [0, 3, 6]) rotateAxis(o, start, unit, speed * dt);
  normalizeAxes(o);
}
