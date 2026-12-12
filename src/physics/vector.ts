export type Vec2 = { x: number; y: number };

export const vec = (x: number, y: number): Vec2 => ({ x, y });

export const add = (a: Vec2, b: Vec2) => vec(a.x + b.x, a.y + b.y);

export const subtract = (a: Vec2, b: Vec2) => vec(a.x - b.x, a.y - b.y);

export const scale = (v: Vec2, factor: number) => vec(v.x * factor, v.y * factor);

export const dot = (a: Vec2, b: Vec2) => a.x * b.x + a.y * b.y;

export const length = (v: Vec2) => Math.hypot(v.x, v.y);

export const distance = (a: Vec2, b: Vec2) => Math.hypot(a.x - b.x, a.y - b.y);

export const rightOf = (v: Vec2) => vec(-v.y, v.x);

export function normalize(v: Vec2) {
  const size = length(v);
  return size === 0 ? vec(0, 0) : scale(v, 1 / size);
}

export function closestPointOnSegment(point: Vec2, start: Vec2, end: Vec2) {
  const segment = subtract(end, start);
  const t = dot(subtract(point, start), segment) / dot(segment, segment);
  return add(start, scale(segment, Math.min(1, Math.max(0, t))));
}
