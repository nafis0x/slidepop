import { play, dirs, type Board, type Piece, type Move } from "../engine";
import { geometry } from "./geometry";
import type { Candidate } from "./verify";
import { auditBranches } from "./branches";
export function visibleDistance(b: Board, p: Piece) {
  const g = b.gates.find((g) => g.color === p.color)!;
  const [dx, dy] = dirs[g.dir],
    axis = dx ? 1 : 0;
  return (
    Math.abs(g.s - Math.min(...p.cells.map((c) => c[axis]))) +
    (dx + dy > 0 ? b.N - 1 : 0) -
    Math.max(...p.cells.map(([x, y]) => x * dx + y * dy))
  );
}
export function screenLayout(b: Board) {
  const pieces = b.P.filter((p) => !p.rock).map((p) => ({
    id: p.id,
    color: p.color,
    d: visibleDistance(b, p),
    ice: p.ice,
    lock: p.lock,
  }));
  const far = pieces.filter((p) => p.d >= Math.ceil(b.N / 2)).length,
    near = pieces.filter((p) => p.d <= 1).length,
    cluster = pieces.filter((p) => p.d <= 2).length;
  const fraction = far / pieces.length;
  const reasons = [
    ...(fraction < 0.6 ? ["short routes"] : []),
    ...(near > 1 ? ["adjacent matches"] : []),
    ...(cluster > 2 ? ["cluster"] : []),
  ];
  return {
    pieces,
    far,
    fraction,
    near,
    cluster,
    reasons,
    pass: !reasons.length,
  };
}
// Project any winning run onto just the first exit. The existing verifier
// proves the exit order. If even relaxed placements at that alignment
// exclude every non-retreating endpoint, no full solution can avoid retreat.
export function analyzeChoices(c: Candidate, budget = 20000) {
  const { board: b, route } = c;
  if (
    b.L < 7 ||
    b.L > 9 ||
    b.P.some((p) => p.link || p.inner || p.lock) ||
    b.limit
  )
    throw Error("pilot rules only");
  const proof = auditBranches(c);
  const { slots, all, narrow, pin, gates } = geometry(b),
    ids = b.P.map((_, i) => i);
  const target = b.P.findIndex((p) => p.id === proof[0].id);
  const bounds = narrow(
    ids,
    all.map((a, i) => (b.P[i].ice ? [0] : a)),
  )!;
  function match(i: number) {
    const gate = b.gates.find((g) => g.color === b.P[i].color)!;
    return gates[i].find(
      (g) => g.dir === gate.dir && g.s === gate.s && g.len === gate.len,
    )?.t;
  }
  const end = pin(ids, bounds, target, match(target)!)!;
  const forced: string[] = [],
    detours: string[] = [];
  for (const i of ids) {
    const p = b.P[i];
    if (i === target || p.rock || p.ice) continue;
    const ds = slots[i].map((a) =>
      visibleDistance(b, {
        ...p,
        cells: a.cells.map((t) => [t % b.N, Math.floor(t / b.N)]),
      }),
    );
    const reached = new Set([0]);
    for (const v of reached)
      for (const j of slots[i][v].edges) if (ds[j] <= ds[v]) reached.add(j);
    const goal = match(i);
    if (goal == null || !reached.has(goal)) detours.push(p.id);
    else if (!end[i].some((v) => reached.has(v))) forced.push(p.id);
  }
  const decisions: {
    offset: number;
    stage: number;
    park: Move;
    blocked: Move;
    recover: Move;
    cell: number;
    closer: boolean;
  }[] = [];
  let state = b.P,
    stage = 1,
    spent = 0,
    streak = 0,
    longest = 0;
  const seen = new Set<string>();
  for (const [offset, m] of route.entries()) {
    const after = play(b, state, m)!;
    streak =
      route[offset - 1]?.id === m.id && route[offset - 1].d === m.d
        ? streak + 1
        : 1;
    longest = Math.max(longest, streak);
    if (stage <= 4 && spent < budget)
      for (const p of state) {
        if (p.id === m.id || p.ice || p.id === route[offset - 1]?.id) continue;
        const key = stage + p.id + m.id;
        if (seen.has(key)) continue;
        for (const [d, [dx, dy]] of Object.entries(dirs)) {
          if (++spent > budget) break;
          const park = { id: p.id, d, n: 1 },
            alt = play(b, state, park);
          if (!alt || alt.exit || play(b, alt.pieces, m)) continue;
          const q = alt.pieces.find((a) => a.id === p.id)!;
          const actor = state.find((a) => a.id === m.id)!,
            [mx, my] = dirs[m.d];
          const overlap = q.cells.find(([x, y]) =>
            actor.cells.some(([u, v]) => u + mx === x && v + my === y),
          );
          if (!overlap) continue;
          const recover = { id: p.id, d: "DURL"["UDLR".indexOf(d)], n: 1 };
          const recovered = play(b, alt.pieces, recover);
          if (
            !recovered ||
            JSON.stringify(recovered.pieces) !== JSON.stringify(state)
          )
            continue;
          decisions.push({
            offset,
            stage,
            park,
            blocked: m,
            recover,
            cell: overlap[1] * b.N + overlap[0],
            closer: !p.rock && visibleDistance(b, q) < visibleDistance(b, p),
          });
          seen.add(key);
          break;
        }
      }
    state = after.pieces;
    if (after.exit) stage++;
  }
  const cells = new Set(decisions.map((d) => d.cell)),
    pockets: number[][] = [];
  for (const t of cells) {
    const group = [t];
    cells.delete(t);
    for (const a of group)
      for (const v of cells)
        if (
          Math.abs((v % b.N) - (a % b.N)) +
            Math.abs(Math.floor(v / b.N) - Math.floor(a / b.N)) ===
          1
        ) {
          cells.delete(v);
          group.push(v);
        }
    pockets.push(group);
  }
  return {
    forced,
    detours,
    decisions,
    pockets,
    longest,
    complete: spent <= budget,
    proof,
  };
}
