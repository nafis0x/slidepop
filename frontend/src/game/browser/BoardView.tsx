"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Board, Move, Piece, legal, dirs, play } from "../engine";
import { contour, paint, Preview } from "./paint";
import { emblems } from "./icons";
import { audioReady, slideSound } from "./audio";
type Props = {
  onReady: (value: boolean) => void;
  hint?: Move;
  clearHint: () => void;
  level: Board;
  pieces: Piece[];
  move: (m: Move) => void;
  disabled: boolean;
  quiet: boolean;
};
type Drag = {
  pointer: number;
  id: string;
  x: number;
  y: number;
  unit: number;
  limits: Map<string, ReturnType<typeof legal>>;
  frame?: number;
  preview?: Preview;
  layer?: HTMLCanvasElement;
  move?: Move;
};
function HintOverlay({
  level,
  pieces,
  hint,
}: {
  level: Board;
  pieces: Piece[];
  hint: Move;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const piece = pieces.find((p) => p.id === hint.id);
  const size = level.N * 100 + 116;
  const [dx, dy] = dirs[hint.d];
  useEffect(() => {
    if (!piece || !canvas.current) return;
    const c = canvas.current.getContext("2d")!;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.clearRect(0, 0, size, size);
    c.translate(58, 58);
    c.fillStyle = "rgba(37,20,51,.25)";
    c.fillRect(0, 0, size - 116, size - 116);
    for (const p of pieces) {
      if (p !== piece && !(piece.link && p.link)) continue;
      const path = contour(p.cells);
      c.save();
      c.clip(path);
      c.clearRect(0, 0, size, size);
      c.restore();
      c.strokeStyle = "#39245b";
      c.lineWidth = 10;
      c.stroke(path);
      c.strokeStyle = "#fffbe5";
      c.lineWidth = 6;
      c.stroke(path);
    }
  }, [piece, pieces, size]);
  if (!piece) return null;
  // Start on the leading edge so the arrow ends in the newly occupied cell.
  const [x, y] = piece.cells.reduce((a, b) =>
    dx * (b[0] - a[0]) + dy * (b[1] - a[1]) > 0 ? b : a,
  );
  const gate =
    x + dx < 0 || y + dy < 0 || x + dx >= level.N || y + dy >= level.N;
  return (
    <div className="hintGuide" aria-hidden>
      <canvas ref={canvas} width={size} height={size} />
      <svg viewBox={`0 0 ${size} ${size}`}>
        <g
          transform={`translate(${108 + x * 100} ${108 + y * 100}) rotate(${(Math.atan2(dy, dx) * 180) / Math.PI}) scale(${gate ? 0.76 : 1} 1)`}
        >
          <path
            d="M0 0H96M73 -22L96 0 73 22"
            stroke="#302043"
            strokeWidth="20"
          />
          <path
            d="M0 0H96M73 -22L96 0 73 22"
            stroke="#fffbee"
            strokeWidth="10"
          />
          <circle
            className="swipeDot"
            r="13"
            fill="#ffcf40"
            stroke="#302043"
            strokeWidth="5"
          />
        </g>
      </svg>
    </div>
  );
}
export function BoardView({
  onReady,
  level,
  pieces,
  move,
  disabled,
  quiet,
  hint,
  clearHint,
}: Props) {
  const host = useRef<HTMLDivElement>(null),
    drag = useRef<Drag | null>(null);
  const render = useRef<(subset?: Piece[]) => void>(() => {});
  const dragLayer = useRef<HTMLCanvasElement | null>(null);
  const [selected, setSelected] = useState("");
  const [error, setError] = useState(false);
  const latest = useRef({ level, pieces });
  function cancelGesture() {
    const current = drag.current;
    if (current?.frame !== undefined) cancelAnimationFrame(current.frame);
    current?.layer?.remove();
    drag.current = null;
  }
  function commit(m: Move) {
    const step = play(level, pieces, m);
    const piece = pieces.find((q) => q.id === step?.exit);
    if (
      piece &&
      host.current &&
      !quiet &&
      !matchMedia("(prefers-reduced-motion:reduce)").matches
    ) {
      const layer = document.createElement("canvas");
      layer.width = layer.height = 1200;
      layer.className = "ghost";
      const [dx, dy] = dirs[m.d],
        scale = 100 / (level.N + 1.16);
      paint(
        layer.getContext("2d")!,
        level,
        [piece],
        { id: piece.id, x: (m.n - 1) * dx, y: (m.n - 1) * dy },
        true,
      );
      host.current.append(layer);
      layer.animate(
        [
          { opacity: 1 },
          {
            opacity: 0,
            transform:
              "translate(" + dx * scale * 1.5 + "%," + dy * scale * 1.5 + "%)",
          },
        ],
        { duration: 200, easing: "ease-out" },
      ).onfinish = () => layer.remove();
    }
    move(m);
  }
  useLayoutEffect(() => {
    latest.current = { level, pieces };
    cancelGesture();
    render.current();
  }, [level, pieces, disabled]);
  useEffect(() => {
    let dead = false,
      game: import("phaser").Game | undefined;
    const stop = () => {
      cancelGesture();
      render.current();
    };
    window.addEventListener("resize", stop);
    window.addEventListener("blur", stop);
    import("phaser")
      .then(({ default: P }) => {
        if (dead) return;
        game = new P.Game({
          type: P.CANVAS,
          width: 1200,
          height: 1200,
          transparent: true,
          parent: host.current!,
          banner: false,
          audio: { noAudio: true },
          input: { mouse: false, touch: false, keyboard: false },
          scene: {
            create(this: import("phaser").Scene) {
              if (dead) return;
              // The puzzle is static between gestures. Let Phaser own the canvas
              // and lifecycle without copying a full texture on every idle frame.
              const game = this.game;
              const ctx = game.canvas.getContext("2d")!;
              render.current = (subset) => {
                const { level, pieces } = latest.current;
                ctx.save();
                paint(ctx, level, subset ?? pieces);
                ctx.restore();
              };
              game.events.on(P.Core.Events.POST_RENDER, () => {
                if (dead) return;
                game.pause();
                render.current();
                if (drag.current?.layer) refreshDrag(drag.current);
              });
              render.current();
              onReady(true);
              document.fonts.ready.then(() => {
                if (dead) return;
                if (drag.current?.layer) refreshDrag(drag.current);
                else render.current();
              });
            },
          },
        });
      })
      .catch(() => setError(true));
    return () => {
      cancelGesture();
      dead = true;
      game?.destroy(true);
      render.current = () => {};
      window.removeEventListener("resize", stop);
      window.removeEventListener("blur", stop);
    };
  }, [onReady]);
  function refreshDrag(t: Drag) {
    const { level, pieces } = latest.current;
    const linked = pieces.find((p) => p.id === t.id)?.link;
    const moving = pieces.filter((p) => p.id === t.id || (linked && p.link));
    render.current(pieces.filter((p) => !moving.includes(p)));
    paint(t.layer!.getContext("2d")!, level, moving, undefined, true);
  }
  function track(e: React.PointerEvent, release = false) {
    const t = drag.current;
    if (!t || e.pointerId !== t.pointer || disabled) return;
    const unit = t.unit,
      x = e.clientX - t.x,
      y = e.clientY - t.y;
    const d =
      Math.abs(x) > Math.abs(y) ? (x > 0 ? "R" : "L") : y > 0 ? "D" : "U";
    const distance = Math.max(Math.abs(x), Math.abs(y));
    const threshold = Math.max(8, Math.min(16, unit * 0.27));
    const cap = t.limits.get(d) ?? legal(level, pieces, t.id, d);
    t.limits.set(d, cap);
    const n = cap.n > 0 && distance >= threshold ? 1 : 0;
    const travel = Math.min(distance / unit, 1, cap.n - (cap.exit ? 0.46 : 0));
    if (!release && n && n !== t.move?.n) slideSound("drag");
    t.move = { id: t.id, d, n };
    if (release) return;
    t.preview = {
      id: t.id,
      x: dirs[d][0] * travel,
      y: dirs[d][1] * travel,
    };
    if (t.frame === undefined)
      t.frame = requestAnimationFrame(() => {
        t.frame = undefined;
        if (drag.current !== t || !t.preview) return;
        if (!t.layer) {
          if (!t.preview.x && !t.preview.y) return;
          const layer = (dragLayer.current ??=
            document.createElement("canvas"));
          if (layer.width !== 1200) layer.width = layer.height = 1200;
          layer.className = "ghost dragPiece";
          t.layer = layer;
          refreshDrag(t);
          host.current!.append(layer);
        }
        const scale = 100 / (level.N + 1.16);
        t.layer.style.transform =
          "translate3d(" +
          t.preview.x * scale +
          "%," +
          t.preview.y * scale +
          "%,0)";
      });
  }
  function release(e: React.PointerEvent) {
    if (drag.current?.pointer !== e.pointerId) return;
    track(e, true);
    const m = drag.current.move;
    cancelGesture();
    if (m && m.n && !disabled) commit(m);
    else render.current();
  }
  function start(e: React.PointerEvent, id: string) {
    if (disabled || !e.isPrimary || e.button !== 0 || drag.current) return;
    audioReady();
    clearHint();
    drag.current = {
      id,
      unit: host.current!.clientWidth / (level.N + 1.16),
      limits: new Map(),
      pointer: e.pointerId,
      x: e.clientX,
      y: e.clientY,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function cancelPointer(e: React.PointerEvent) {
    if (e.pointerId !== drag.current?.pointer) return;
    cancelGesture();
    render.current();
  }
  const pct = (n: number) => (100 * n) / (level.N + 1.16) + "%";
  return (
    <div
      className="frame"
      role="group"
      aria-label="Puzzle board"
      onPointerMove={(e) => track(e)}
      onPointerUp={release}
      onPointerCancel={cancelPointer}
      onLostPointerCapture={cancelPointer}
    >
      <div ref={host} className="surface" aria-hidden />
      {hint && !disabled && (
        <HintOverlay level={level} pieces={pieces} hint={hint} />
      )}
      {error && <p>Board could not load. Refresh and try again.</p>}
      {pieces.flatMap((p) =>
        p.cells.map(([x, y], i) => (
          <button
            className={"cell " + (selected === p.id ? "selected" : "")}
            key={p.id + "-" + i}
            style={{
              left: pct(x + 0.58),
              top: pct(y + 0.58),
              width: pct(1),
              height: pct(1),
            }}
            disabled={disabled}
            aria-hidden={i !== 0}
            tabIndex={i ? -1 : 0}
            data-piece={p.id}
            aria-label={[
              p.color,
              p.id,
              emblems[p.color] + " symbol",
              "row " + (y + 1),
              "column " + (x + 1),
              p.axis === "H" ? "horizontal" : p.axis ? "vertical" : "",
              p.lock ? "locked " + p.lock : "",
              p.ice ? "frozen " + p.ice : "",
              p.key ? "key" : "",
              p.stripe ? "striped" : "",
              p.inner && "inside " + p.inner + " " + emblems[p.inner],
              p.bomb ? "bomb" : "",
              p.link ? "linked" : "",
              level.gates
                .filter((g) => g.color === p.color)
                .map((g) => g.dir + " gate " + (g.s + 1))
                .join(),
            ]
              .filter(Boolean)
              .join(" ")}
            onFocus={(e) => {
              if (e.target.matches(":focus-visible")) setSelected(p.id);
            }}
            onBlur={() => setSelected("")}
            onPointerDown={(e) => start(e, p.id)}
            onKeyDown={(e) => {
              const d = (
                {
                  ArrowUp: "U",
                  ArrowLeft: "L",
                  ArrowRight: "R",
                  ArrowDown: "D",
                } as Record<string, string>
              )[e.key];
              if (d && !drag.current) {
                e.preventDefault();
                if (!e.repeat) commit({ id: p.id, d, n: 1 });
              }
            }}
          />
        )),
      )}
    </div>
  );
}
