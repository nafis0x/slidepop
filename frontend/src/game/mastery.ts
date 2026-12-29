import { remaining, type Piece } from "./engine";

export function describeExit(before: Piece[], after: Piece[], total: number) {
  let detail = "";
  for (const piece of after) {
    const old = before.find((p) => p.id === piece.id);
    if (!old) continue;
    if (old.lock && !piece.lock) return "Lock opened";
    if (old.ice && !piece.ice) return "Block thawed";
    if (old.inner && !piece.inner) detail = "Inner block revealed";
    else if (old.lock && piece.lock && old.lock > piece.lock)
      detail = "Lock " + old.lock + " → " + piece.lock;
    else if (old.ice && piece.ice && old.ice > piece.ice)
      detail = "Ice " + old.ice + " → " + piece.ice;
    else if (old.link && !piece.link && !detail) detail = "Link released";
  }
  const left = remaining(after);
  return (
    detail ||
    (left < remaining(before) ? total - left + " of " + total + " cleared" : "")
  );
}

export function describeResult(moves: number, previous?: number) {
  const score = moves + (moves === 1 ? " move" : " moves");
  if (previous === undefined) return "First clear · " + score;
  if (moves < previous)
    return "New best · " + score + " · " + (previous - moves) + " fewer";
  return score + " · Best " + previous;
}
