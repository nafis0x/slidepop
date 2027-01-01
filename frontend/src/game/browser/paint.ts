import { drawMark, iconCenter } from "./icons";
import { Board, Piece, dirs } from "../engine";
export type Preview = { id: string; x: number; y: number };
export const colors: Record<string, string> = {
  orange: "#ff8734",
  indigo: "#768afd",
  lime: "#9bdb31",
  teal: "#28ccda",
  plum: "#d65bdd",
  brown: "#da9969",
  cyan: "#6ce4ff",
  red: "#ff5552",
  gold: "#ffbf18",
  blue: "#289bff",
  violet: "#9958fa",
  mint: "#19d5a1",
  pink: "#ff69aa",
  gray: "#939bad",
};

function shade(c: string, n: number) {
  return (
    "rgb(" +
    [1, 3, 5]
      .map((i) =>
        Math.min(255, Math.max(0, parseInt(c.slice(i, i + 2), 16) + n)),
      )
      .join(",") +
    ")"
  );
}
// Trace the outer grid edges. Round both inside and outside bends after insetting.
export function contour(cells: number[][]) {
  const edges = new Map<number, number>();
  for (const [x, y] of cells) {
    const a = x + 32 * y;
    for (const [u, v] of [
      [a, a + 1],
      [a + 1, a + 33],
      [a + 33, a + 32],
      [a + 32, a],
    ]) {
      if (
        cells.some(
          ([i, j]) =>
            i === x + Number(v - u === 32) - Number(v - u === -32) &&
            j === y + Number(v - u === -1) - Number(v - u === 1),
        )
      )
        continue;
      edges.set(u, v);
    }
  }
  const path = new Path2D();
  while (edges.size) {
    let v = edges.keys().next().value!;
    const pts: number[][] = [];
    while (edges.has(v)) {
      pts.push([(v % 32) * 100, Math.floor(v / 32) * 100]);
      const w = edges.get(v)!;
      edges.delete(v);
      v = w;
    }
    const corners = pts.map(([x, y], i) => {
      const a = pts[(i + pts.length - 1) % pts.length],
        b = pts[(i + 1) % pts.length];
      const dx = (b[0] - a[0]) / 100,
        dy = (b[1] - a[1]) / 100;
      return [x - Math.sign(dy) * 4, y + Math.sign(dx) * 4];
    });
    corners.forEach(([x, y], i) => {
      const [a, b] = corners[(i + 1) % corners.length],
        [u, v] = corners[(i + corners.length - 1) % corners.length];
      const r = 21,
        X = x + Math.sign(u - x) * r,
        Y = y + Math.sign(v - y) * r;
      if (i === 0) path.moveTo(X, Y);
      else path.lineTo(X, Y);
      path.quadraticCurveTo(
        x,
        y,
        x + Math.sign(a - x) * r,
        y + Math.sign(b - y) * r,
      );
    });
    path.closePath();
  }
  return path;
}
export function paint(
  c: CanvasRenderingContext2D,
  l: Board,
  b: Piece[],
  drag?: Preview,
  ghost = false,
) {
  const n = l.N,
    size = n * 100;
  c.setTransform(1200 / (size + 116), 0, 0, 1200 / (size + 116), 0, 0);
  c.clearRect(0, 0, size + 116, size + 116);
  c.translate(58, 58);
  function box(
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
    fill: string | CanvasGradient,
  ) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    c.fillStyle = fill;
    c.fill();
  }
  function label(s: string, x: number, y: number, f: number, color: string) {
    c.font = "600 " + f + "px Fredoka, Arial, sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillStyle = color;
    c.fillText(s, x, y);
  }
  // An inset playfield with one quiet seam per cell. Fixed wood plugs
  // stay visually distinct from the movable graphite obstacles.
  if (!ghost) {
    box(-2, -2, size + 4, size + 4, 11, "#71422d");
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const u = x * 100,
          v = y * 100;
        if (l.walls.includes(y * n + x)) {
          box(u + 1, v + 2, 98, 97, 10, "#965935");
          box(u + 1, v, 98, 93, 10, "#efbe82");
          box(u + 4, v + 2, 92, 5, 2, "#ffdda2");
          for (const k of [21, 38, 61, 78])
            box(u + 9, v + k, 82, 2, 1, "#b7723a31");
          continue;
        }
        box(u + 1, v + 1, 98, 98, 5, (x + y) % 2 ? "#a46c48" : "#a9714c");
        box(u + 2, v + 2, 96, y === 0 ? 10 : 4, 2, "#572b221e");
        box(u + 3, v + 96, 94, 2, 1, "#f9c9913d");
      }
  }
  function stripes(x: number, y: number, w: number, h: number) {
    c.save();
    c.beginPath();
    c.rect(x, y, w, h);
    c.clip();
    for (let i = x - h; i < x + w; i += 24) {
      c.beginPath();
      c.moveTo(i, y + h);
      c.lineTo(i + h, y);
      c.strokeStyle = "#ffffff77";
      c.lineWidth = 10;
      c.stroke();
    }
    c.restore();
  }
  if (!ghost)
    for (const g of l.gates) {
      const [dx, dy] = dirs[g.dir],
        s = g.s * 100 + 1,
        x = dx < 0 ? -45 : dx ? size : s,
        y = dy < 0 ? -45 : dy ? size : s,
        w = dx ? 45 : g.len * 100 - 2,
        h = dy ? 45 : g.len * 100 - 2;
      // Rotate the local slot so its open edge always faces the puzzle.
      c.save();
      c.translate(x + w / 2, y + h / 2);
      c.rotate(Math.atan2(dy, dx) + Math.PI / 2);
      const length = dx ? h : w,
        left = -length / 2;
      box(left - 1, -24, length + 2, 48, 13, "#83472d");
      box(left + 1, -22, length - 2, 45, 11, shade(colors[g.color], -52));
      box(left + 2, -21, length - 4, 38, 10, colors[g.color]);
      c.beginPath();
      c.roundRect(left + 2, -21, length - 4, 38, 10);
      c.clip();
      if (g.stripe) stripes(left, -21, length, 38);
      box(left + 8, -19, length - 16, 4, 2, "#ffffff70");
      box(left + 9, 6, length - 18, 6, 3, "#37193042");
      c.restore();
    }
  const linked = b.find((t) => t.id === drag?.id)?.link;
  for (const p of b) {
    c.save();
    if (drag && (p.id === drag.id || (p.link && linked)))
      c.translate(drag.x * 100, drag.y * 100);
    const path = contour(p.cells),
      base = colors[p.color];
    const xs = p.cells.map((z) => z[0]),
      ys = p.cells.map((z) => z[1]),
      top = Math.min(...ys) * 100,
      bottom = Math.max(...ys) * 100 + 100;
    c.shadowColor = "#3d1a2377";
    c.shadowBlur = 6;
    c.shadowOffsetY = 5;
    c.fillStyle = shade(base, -56);
    c.fill(path);
    c.shadowColor = "transparent";
    c.clip(path);
    c.translate(0, -7);
    const grad = c.createLinearGradient(0, top, 0, bottom);
    grad.addColorStop(0, shade(base, 76));
    grad.addColorStop(0.11, shade(base, 39));
    grad.addColorStop(0.34, shade(base, 12));
    grad.addColorStop(0.78, base);
    grad.addColorStop(1, shade(base, -14));
    c.fillStyle = grad;
    c.fill(path);
    c.lineWidth = 5;
    c.strokeStyle = "#ffffff66";
    c.stroke(path);
    if (p.stripe) stripes(0, 0, size, size);
    if (p.ice) {
      c.fillStyle = "#cefaffbb";
      c.fill(path);
      c.strokeStyle = "#e6ffff";
      c.lineWidth = 14;
      c.stroke(path);
    }
    // Center rule badges on solid cells, including irregular elbows.
    const [x, y] = iconCenter(p.cells);
    const status = p.lock ? "lock" : p.ice ? "ice" : p.key ? "key" : undefined;
    const count = p.lock || p.ice;
    const badges = [
      status,
      p.link ? "link" : null,
      p.inner ? "inner" : null,
      p.bomb ? "bomb" : null,
    ].filter(Boolean) as string[];
    // Spread simultaneous rules across the piece. A one-cell linked
    // half can carry a lock and timer too, so stack overflow vertically.
    const slots = badges.length + Number(!!p.axis);
    const square =
      new Set(xs).size === 2 && new Set(ys).size === 2 && p.cells.length === 4;
    for (const [i, name] of badges.entries()) {
      const number = name === status ? count : undefined;
      const width = number ? 77 : 52;
      const cell = Math.min(i, p.cells.length - 1);
      const [u, v] = p.cells[cell];
      const extra = slots - p.cells.length;
      const stack = extra > 0 && cell === p.cells.length - 1;
      const offset = stack ? (i === cell ? -20 : 20) : 0;
      const side = stack && extra === 2 && i !== cell;
      const scale = side
        ? 0.7
        : stack
          ? 0.75
          : square && slots === 1
            ? 1.35
            : 1;
      c.save();
      if (slots === 1) c.translate(x, y + 4);
      else
        c.translate(
          u * 100 + 50 + (side ? (i === cell + 1 ? -20 : 20) : 0),
          v * 100 + 54 + offset,
        );
      c.scale(scale, scale);
      const left = -width / 2;
      const ink =
        name === "key"
          ? "#ffda55"
          : name === "ice"
            ? "#a9f3ff"
            : name === "lock"
              ? "#ffe2a4"
              : "#fffaf0";
      box(left - 2, -27, width + 4, 55, 21, "#fff6dfbb");
      box(
        left,
        -25,
        width,
        51,
        19,
        name === "bomb" ? "#932340" : name === "ice" ? "#154870" : "#282542",
      );
      if (name === "inner") {
        box(left + 7, -18, 38, 37, 10, "#fffdf4");
        box(left + 10, -15, 32, 31, 8, colors[p.inner!]);
      } else {
        drawMark(c, name, left + 25, 0, 35, ink);
        if (number) label(String(number), left + 56, 1, 33, "white");
      }

      c.restore();
    }
    if (p.axis) {
      // One complete rail survives even on an L or a narrow upright bar.
      const anchor = p.cells.at(-1)!;
      c.save();
      if (badges.length)
        c.translate(anchor[0] * 100 + 50, anchor[1] * 100 + 54);
      else c.translate(x, y + 4);
      if (p.axis === "V") c.rotate(Math.PI / 2);
      box(-38, -18, 76, 36, 18, "#221d3bd9");
      c.beginPath();
      c.moveTo(-25, 0);
      c.lineTo(25, 0);
      for (const s of [-1, 1]) {
        c.moveTo(s * 16, -9);
        c.lineTo(s * 25, 0);
        c.lineTo(s * 16, 9);
      }
      c.lineWidth = 5;
      c.lineCap = c.lineJoin = "round";
      c.strokeStyle = "#fffdf4";
      c.stroke();
      c.restore();
    }
    c.restore();
  }
}
