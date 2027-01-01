// Only gameplay constraints need markings. Plain blocks and gates use color.
export const marks: Record<string, string> = {
  lock: "M6.5 10V7a5.5 5.5 0 0 1 11 0v3 M5 10h14q2 0 2 2v8q0 2-2 2H5q-2 0-2-2v-8q0-2 2-2Z M12 15v2",
  key: "M12.5 11.5a6 6 0 1 0-1 1L20 21l2-2-2-2 1-1-3-3-1 1Z M6.5 6.5h.1",
  ice: "M12 1V23M2 6L22 18M2 18L22 6M9 3L12 6L15 3M9 21L12 18L15 21",
  link: "M10 8L14 4A5 5 0 0 1 21 11L17 15M14 16L10 20A5 5 0 0 1 3 13L7 9M8 16L16 8",
  bomb: "M10 7A8 8 0 1 0 11 7ZM14 8Q15 1 21 5M20 1V3M20 6L22 8",
};
export function iconCenter(cells: number[][]) {
  const xs = cells.map(([x]) => x),
    ys = cells.map(([, y]) => y);
  const left = Math.min(...xs),
    top = Math.min(...ys),
    right = Math.max(...xs),
    bottom = Math.max(...ys);
  if (cells.length === (right - left + 1) * (bottom - top + 1))
    return [(left + right + 1) * 50, (top + bottom + 1) * 50];
  // Irregular outlines can have empty centers. Prefer the most connected cell.
  const degree = ([x, y]: number[]) =>
    cells.filter(([u, v]) => Math.abs(u - x) + Math.abs(v - y) === 1).length;
  return cells
    .reduce((best, p) => (degree(p) > degree(best) ? p : best))
    .map((v) => v * 100 + 50);
}
const paths = new Map<string, Path2D>();
export function drawMark(
  c: CanvasRenderingContext2D,
  name: string,
  x: number,
  y: number,
  size: number,
  ink: string,
) {
  let path = paths.get(name);
  if (!path) {
    path = new Path2D(marks[name]);
    paths.set(name, path);
  }
  c.save();
  c.translate(x, y);
  c.scale(size / 24, size / 24);
  c.translate(-12, -12);
  c.lineJoin = c.lineCap = "round";
  c.strokeStyle = ink;
  c.lineWidth = name === "link" ? 3.4 : 2.6;
  c.stroke(path);
  c.restore();
}
