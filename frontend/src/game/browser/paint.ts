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
const symbols: Record<string, string> = {
  orange: "□",
  indigo: "♜",
  lime: "☀",
  teal: "✦",
  plum: "♪",
  brown: "◎",
  cyan: "▽",
  red: "△",
  gold: "☆",
  blue: "○",
  mint: "◇",
  violet: "+",
  pink: "♡",
  gray: "×",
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
      const r = 16,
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
  if (!ghost)
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        if (l.walls.includes(y * n + x)) continue;
        box(x * 100, y * 100, 101, 101, 0, "#926542");
        box(x * 100 + 1, y * 100 + 2, 97, 96, 5, "#b98558");
        box(x * 100 + 2, y * 100 + 5, 96, 92, 4, "#c59262");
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
      box(x - 2, y - 2, w + 4, h + 4, 13, "#56301f");
      box(x, y, w, h, 12, colors[g.color]);
      if (g.stripe) stripes(x, y, w, h);
      label(symbols[g.color], x + w / 2, y + h / 2, 34, "#28203b");
      for (const sign of [-1, 1]) {
        c.save();
        c.translate(
          x + w / 2 + sign * (dx ? 0 : w * 0.32),
          y + h / 2 + sign * (dy ? 0 : h * 0.32),
        );
        c.rotate(Math.atan2(dy, dx));
        c.beginPath();
        c.moveTo(-6, -10);
        c.lineTo(5, 0);
        c.lineTo(-6, 10);
        c.strokeStyle = "#462638";
        c.lineWidth = 4;
        c.stroke();
        c.restore();
      }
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
    c.translate(0, -8);
    const grad = c.createLinearGradient(0, top, 0, bottom);
    grad.addColorStop(0, shade(base, 65));
    grad.addColorStop(0.34, shade(base, 12));
    grad.addColorStop(1, base);
    c.fillStyle = grad;
    c.fill(path);
    c.lineWidth = 6;
    c.strokeStyle = "#ffffff55";
    c.stroke(path);
    if (p.stripe) stripes(0, 0, size, size);
    if (p.ice) {
      c.fillStyle = "#cefaffbb";
      c.fill(path);
      c.strokeStyle = "#e6ffff";
      c.lineWidth = 14;
      c.stroke(path);
    }
    const row = Math.min(...ys),
      col = Math.min(...xs);
    let [x, y] = p.cells[0].map((v) => v * 100 + 50);
    if (xs.every((v) => v === col)) y = (top + bottom) / 2;
    if (ys.every((v) => v === row)) x = (col + Math.max(...xs) + 1) * 50;
    const tag = p.lock
      ? "Lock " + p.lock
      : p.key
        ? "Key"
        : p.ice
          ? "Ice " + p.ice
          : p.link
            ? "Link"
            : p.bomb
              ? "Fuse"
              : "";
    label(
      symbols[p.color],
      x,
      y - (tag || p.inner ? 9 : -3),
      42,
      shade(base, -99),
    );
    if (tag || p.inner) {
      box(x - 37, y + 12, 74, 30, 12, p.inner ? colors[p.inner] : "#fff9ed");
      label(p.inner ? symbols[p.inner] : tag, x, y + 27, 22, "#272038");
    }
    if (p.axis) {
      const hor = p.axis === "H";
      for (const s of [-1, 1]) {
        const coord = hor ? xs : ys;
        c.save();
        c.translate(
          hor
            ? s < 0
              ? Math.min(...coord) * 100 + 23
              : Math.max(...coord) * 100 + 77
            : col * 100 + 50,
          hor ? row * 100 + 52 : s < 0 ? top + 28 : bottom - 21,
        );
        c.rotate((hor ? 0 : Math.PI / 2) + (s < 0 ? Math.PI : 0));
        c.beginPath();
        c.moveTo(-5, -12);
        c.lineTo(6, 0);
        c.lineTo(-5, 12);
        c.lineWidth = 7;
        c.lineJoin = "round";
        c.strokeStyle = "white";
        c.stroke();
        c.restore();
      }
    }
    if (p.bomb) {
      const [u, v] = p.cells.at(-1)!;
      const badgeY = v * 100 + (xs.every((value) => value === col) ? 55 : 12);
      box(u * 100 + 55, badgeY, 38, 34, 13, "#441e34");
      label("!", u * 100 + 74, badgeY + 16, 27, "white");
    }
    c.restore();
  }
}
