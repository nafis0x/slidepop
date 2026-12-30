// Shared 24-unit silhouettes for board pieces, gates and nested layers.
export const emblems: Record<string, string> = {
  red: "heart",
  blue: "drop",
  mint: "leaf",
  gold: "sun",
  violet: "moon",
  orange: "flame",
  indigo: "crown",
  lime: "bolt",
  teal: "diamond",
  pink: "flower",
  plum: "star",
  cyan: "cloud",
  brown: "acorn",
  gray: "rock",
};
export const marks: Record<string, string> = {
  heart: "M12 22C9 19 1 14 1 8C1 1 9 0 12 6C15 0 23 1 23 8C23 14 15 19 12 22Z",
  drop: "M12 1C9 6 3 11 3 15A9 8 0 0 0 21 15C21 11 15 6 12 1Z",
  leaf: "M2 22L9 14L18 6L6 14C1 5 14 3 23 1C21 10 22 22 10 18L4 24Z",
  sun: "M12 5A7 7 0 1 0 12 19A7 7 0 1 0 12 5Z M12 1V3M12 21V23M1 12H3M21 12H23M4 4L6 6M18 18L20 20M4 20L6 18M18 6L20 4",
  moon: "M21 16A10.5 10.5 0 1 1 10 2A10 10 0 0 0 21 16Z",
  flame:
    "M10 1Q17 5 16 12L20 8C26 19 17 23 12 23Q17 17 11 13Q11 18 8 22C1 19 2 13 6 8L8 12Q12 8 10 1Z",
  crown: "M1 5L7 11L12 2L17 11L23 5L20 20H4Z",
  bolt: "M13 1L3 14H10L8 23L21 9H14L17 1Z",
  diamond: "M12 1L23 12L12 23L1 12Z M12 7L17 12L12 17L7 12Z",
  flower:
    "M8 7C6 0 18 0 16 7C23 3 26 14 19 14C26 19 15 26 12 19C9 26 -2 19 5 14C-2 14 1 3 8 7Z M12 9A3 3 0 1 0 12 15A3 3 0 1 0 12 9Z",
  star: "M12 1L15 8L23 9L17 15L19 23L12 19L5 23L7 15L1 9L9 8Z",
  cloud: "M6 20A6 6 0 1 1 6 8A7 7 0 0 1 20 10A5 5 0 0 1 18 20Z",
  acorn:
    "M2 10Q3 4 10 4L12 1H15L14 4Q21 5 22 10ZM5 13H19Q19 19 12 23Q5 19 5 13Z",
  rock: "M1 17L7 5L15 3L23 16L19 21H4Z",
  lock: "M6 10V8A6 6 0 0 1 18 8V10M4 10H20V22H4ZM12 15V17",
  key: "M10 13A5.5 5.5 0 1 1 11 12L21 22M16 17L19 14M19 20L22 17",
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
  badge = false,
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
  const ink = "#26203f";
  if (badge) {
    c.strokeStyle = name === "bomb" ? "white" : ink;
    c.lineWidth = 3;
    c.stroke(path);
  } else {
    c.strokeStyle = "#fffcf1";
    c.lineWidth = 3.2;
    c.stroke(path);
    c.fillStyle = ink;
    c.fill(path, "evenodd");
    if (name === "sun") {
      c.lineWidth = 2.4;
      c.strokeStyle = ink;
      c.stroke(path);
    }
  }
  c.restore();
}
