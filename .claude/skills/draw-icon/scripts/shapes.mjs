// Exact geometry for sketches. Angles in degrees, clockwise from the right (y goes down).
const n = (v) => +v.toFixed(3);

/** The point at an angle on a circle. */
export const point = (r, angle, cx = 12, cy = 12) => {
  const a = (angle * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
};

/** An arc of a circle, clockwise from one angle to a larger one. */
export const arc = (r, from, to, cx = 12, cy = 12) => {
  const [a, b] = [point(r, from, cx, cy), point(r, to, cx, cy)];
  return `M${n(a[0])} ${n(a[1])}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${n(b[0])} ${n(b[1])}`;
};

/** Turns points around the centre: const at = turn(120); `M${at(22, 12)}L${at(7, 12)}` */
export const turn = (angle, cx = 12, cy = 12) => (x, y) => {
  const a = (angle * Math.PI) / 180;
  const [dx, dy] = [x - cx, y - cy];
  return `${n(cx + dx * Math.cos(a) - dy * Math.sin(a))} ${n(cy + dx * Math.sin(a) + dy * Math.cos(a))}`;
};

/** A line through [x, y, radius] points, each corner rounded by a tangent arc. */
export const rounded = (points, closed = true) => {
  const corners = points.map(([x, y, r = 0], i) => {
    if (!r || (!closed && (i === 0 || i === points.length - 1))) return { start: [x, y], end: [x, y] };
    const towards = ([px, py]) => {
      const length = Math.hypot(px - x, py - y);
      return [(px - x) / length, (py - y) / length];
    };
    const u = towards(points.at(i - 1));
    const v = towards(points[(i + 1) % points.length]);
    const reach = r / Math.tan(Math.acos(u[0] * v[0] + u[1] * v[1]) / 2);
    return {
      start: [x + u[0] * reach, y + u[1] * reach],
      end: [x + v[0] * reach, y + v[1] * reach],
      turn: `A${r} ${r} 0 0 ${u[0] * v[1] - u[1] * v[0] < 0 ? 1 : 0} `,
    };
  });
  const at = ([x, y]) => `${n(x)} ${n(y)}`;
  const rest = closed ? [...corners.slice(1), corners[0]] : corners.slice(1);
  return `M${at(corners[0].end)}${rest.map((c) => `L${at(c.start)}${c.turn ? c.turn + at(c.end) : ''}`).join('')}${closed ? 'z' : ''}`;
};
