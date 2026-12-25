import { dirs, validate } from "../engine";
import type { Candidate } from "./verify";
import { geometry } from "./geometry";
import { helperBand, replayStages } from "./stages";
import { profile } from "./profiles";

export function auditBranches({ board: b, route }: Candidate) {
  validate(b);
  const stages = replayStages(b, route);
  if (b.N < 6 || b.N > 8 || new Set(b.gates.map((g) => g.dir)).size !== 4)
    throw Error("compact layout");
  const team = b.P.filter((p) => p.link);
  const rear = team[1];
  const members = b.P.filter((p) => p !== rear);
  const gate = (color: string) => {
    const g = b.gates.filter((g) => g.color === color);
    if (g.length !== 1) throw Error("ambiguous gate");
    return g[0];
  };
  // Before the payoff the linked pair is a rigid shape. Its rear cannot
  // cross its gate first because the front occupies the entire leading row.
  if (team.length) {
    if (
      team.length !== 2 ||
      team.some((p) => p.inner || p.rock || p.ice || p.lock) ||
      gate(team[0].color).dir !== gate(rear.color).dir
    )
      throw Error("unsupported pair");
    const [dx, dy] = dirs[gate(rear.color).dir],
      proj = ([x, y]: number[]) => dx * x + dy * y;
    if (
      Math.min(...team[0].cells.map(proj)) <= Math.max(...rear.cells.map(proj))
    )
      throw Error("rear bypass");
  }
  const bodies = members.map((p) =>
    p.link ? { ...p, cells: [...p.cells, ...rear.cells], link: false } : p,
  );
  for (const p of bodies)
    for (const axis of [0, 1]) {
      const a = p.cells.map((c) => c[axis]);
      if (Math.max(...a) - Math.min(...a) > 2) throw Error("oversize");
    }
  const { slots, all, pin, narrow, distances } = geometry({ ...b, P: bodies });
  function destination(i: number, color: string) {
    const g = gate(color),
      p = members[i],
      [dx, dy] = dirs[g.dir];
    return slots[i].findIndex((a) => {
      const ox = a.x - slots[i][0].x,
        oy = a.y - slots[i][0].y;
      const cells = p.cells.map(([x, y]) => [x + ox, y + oy]);
      return (
        Math.max(...cells.map(([x, y]) => x * dx + y * dy)) ===
          (dx + dy > 0 ? b.N - 1 : 0) &&
        Math.min(...cells.map((c) => c[dx ? 1 : 0])) === g.s
      );
    });
  }
  const goals = members.map((p, i) => (p.rock ? -1 : destination(i, p.color)));
  let prev = members.map(() => [0]);
  return stages.map(({ pieces, id, helpers, path }, s) => {
    const band = helperBand(b.L, s, stages.length);
    if (!band)
      return {
        id,
        helpers,
        required: [],
        payoff: true,
        swipes: path.length,
        swipeFloor: 1,
      };
    const target = members.findIndex((p) => p.id === id);
    if (target < 0 || members[target].link) throw Error("early split");
    const live = members.map((p) => pieces.find((a) => a.id === p.id));
    const ids = live.flatMap((p, i) => (p ? [i] : []));
    const frozen = (i: number) => live[i]?.ice || live[i]?.lock;
    const bounds = narrow(
      ids,
      all.map((a, i) => (frozen(i) ? [0] : a)),
    );
    if (!bounds) throw Error("inconsistent geometry");
    for (const i of ids)
      if (
        i !== target &&
        !frozen(i) &&
        !members[i].rock &&
        bounds[i].includes(goals[i])
      )
        throw Error("alternate exit " + s);
    const p = members[target];
    const t = p.inner ? destination(target, p.inner) : goals[target];
    if (t !== goals[target]) throw Error("layer alignment");
    const end = pin(ids, bounds, target, t);
    if (!end) throw Error("unreachable");
    const required: string[] = [];
    let swipeFloor = 1;
    for (const i of ids) {
      if (i !== target && !end[i].some((v) => prev[i].includes(v)))
        required.push(members[i].link ? "linked" : members[i].id);
      const a = live[i]!,
        cells = a.link
          ? pieces.filter((q) => q.link).flatMap((q) => q.cells)
          : a.cells,
        x = Math.min(...cells.map((c) => c[0])),
        y = Math.min(...cells.map((c) => c[1]));
      const d = distances(
        i,
        slots[i].findIndex((v) => v.x === x && v.y === y),
      );
      swipeFloor += Math.min(...end[i].map((v) => d[v]));
    }
    prev = end;
    if (
      required.length < band[0] ||
      helpers.length > band[1] ||
      required.some((k) => !helpers.includes(k)) ||
      (s < 4 && helpers.length !== required.length)
    )
      throw Error("helper band " + s);
    const [low, high] = profile(b.L).opening ?? [
      b.L < 13 ? 13 : b.L < 19 ? 14 : 15,
      25,
    ];
    if (
      !s &&
      (swipeFloor < low || path.length > high || path.length !== swipeFloor)
    )
      throw Error("opening");
    return {
      id,
      helpers,
      required,
      payoff: false,
      swipes: path.length,
      swipeFloor,
    };
  });
}

export function verifySustained(
  c: Candidate,
  r: ReturnType<typeof profile>,
  budget: { deadline: number; maxStates: number },
) {
  try {
    const { board: b, route } = c;
    if (b.L !== r.L || b.P.filter((p) => !p.rock).length < 5)
      throw Error("profile");
    if (route.length > budget.maxStates || performance.now() >= budget.deadline)
      throw Error("inconclusive");
    for (const [i, g] of b.gates.entries()) {
      if (
        b.gates
          .slice(0, i)
          .some(
            (a) => a.dir === g.dir && g.s < a.s + a.len && a.s < g.s + g.len,
          )
      )
        throw Error("overlapping gates");
      for (let j = g.s; j < g.s + g.len; j++) {
        const cell =
          g.dir === "U"
            ? j
            : g.dir === "D"
              ? b.N * (b.N - 1) + j
              : j * b.N + (g.dir === "L" ? 0 : b.N - 1);
        if (b.walls.includes(cell)) throw Error("blocked gate");
      }
    }
    const report = auditBranches(c);
    let margin = b.limit ? b.limit * 1000 - route.length * 1450 : Infinity;
    let elapsed = 0;
    for (const stage of report) {
      elapsed += stage.swipes * 1450;
      const fuse = b.P.find((p) => p.id === stage.id)?.bomb;
      if (fuse) margin = Math.min(margin, fuse * 1000 - elapsed);
    }
    if (performance.now() >= budget.deadline) throw Error("inconclusive");
    return {
      ok: true as const,
      report,
      opening: report[0].swipes,
      margin,
      travel: b.P.map((p) => route.filter((m) => m.id === p.id).length),
    };
  } catch (e) {
    return { ok: false as const, reason: (e as Error).message };
  }
}
