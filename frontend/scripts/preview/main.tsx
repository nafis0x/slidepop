import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { BoardView } from "../../src/game/browser/BoardView";
import { play, remaining, type Move } from "../../src/game/engine";
import type { Candidate } from "../../src/game/puzzles/verify";
import "../../src/app/style.css";
import "./preview.css";

type Entry = Candidate & { name: string };
function Game({
  entries,
  index,
  select,
}: {
  entries: Entry[];
  index: number;
  select: (i: number) => void;
}) {
  const { board, route, seed, name } = entries[index];
  const [history, setHistory] = useState([board.P]),
    [running, run] = useState(false),
    [step, setStep] = useState(-1);
  const pieces = history.at(-1)!,
    left = remaining(pieces);
  function reset() {
    run(false);
    setStep(-1);
    setHistory([board.P]);
  }
  function move(m: Move) {
    setHistory((h) => {
      const next = play(board, h.at(-1)!, m);
      return next ? [...h, next.pieces] : h;
    });
  }
  useEffect(() => {
    if (!running || step < 0) return;
    if (step >= route.length) {
      run(false);
      return;
    }
    const timer = setTimeout(() => {
      move(route[step]);
      setStep(step + 1);
    }, 180);
    return () => clearTimeout(timer);
  }, [step, running]);
  return (
    <main>
      <section>
        <div className="eyebrow">Strategy preview · Level 0{board.L}</div>
        <h1>{name}</h1>
        <nav aria-label="Choose a pilot level">
          {[7, 8, 9].map((l, i) => (
            <button
              key={l}
              aria-pressed={l === board.L}
              onClick={() => select(i * 3)}
            >
              0{l}
            </button>
          ))}
          <select
            aria-label="Layout"
            value={index % 3}
            onChange={(e) =>
              select(index - (index % 3) + Number(e.target.value))
            }
          >
            {["A", "B", "C"].map((v, i) => (
              <option key={v} value={i}>
                Layout {v}
              </option>
            ))}
          </select>
        </nav>
      </section>
      <div className="tray">
        <BoardView
          level={board}
          pieces={pieces}
          disabled={running || !left}
          clearHint={() => {}}
          quiet={false}
          move={(m) => {
            setStep(-1);
            move(m);
          }}
        />
      </div>
      <div className="stats" aria-live="polite">
        {left ? (
          <>
            {" "}
            <strong>{history.length - 1}</strong> moves ·{" "}
            <strong>{left}</strong> left
          </>
        ) : (
          <strong>Level complete!</strong>
        )}
      </div>
      <div className="actions">
        <button
          disabled={running || history.length < 2}
          onClick={() => {
            setHistory((h) => h.slice(0, -1));
            setStep(-1);
          }}
        >
          Undo
        </button>
        <button onClick={reset}>Restart</button>
        <button
          className="primary"
          onClick={() => {
            if (step < 0 || step === route.length) {
              reset();
              setStep(0);
            }
            run(!running);
          }}
        >
          {running
            ? "Pause"
            : step >= 0 && step < route.length
              ? "Resume"
              : "Replay"}
        </button>
      </div>
      <small>Seed {seed} · Practice only</small>
    </main>
  );
}
function App({ entries }: { entries: Entry[] }) {
  const [index, select] = useState(0);
  return <Game key={index} entries={entries} index={index} select={select} />;
}
declare const __PILOT_BOARDS__: Entry[];
createRoot(document.getElementById("root")!).render(
  <App entries={__PILOT_BOARDS__} />,
);
