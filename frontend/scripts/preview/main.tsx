import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import { describeExit, describeResult } from "../../src/game/mastery";
import { Soundtrack, AudioSettings } from "../../src/game/browser/Soundtrack";
import {
  matchSound,
  slideSound,
  victorySound,
} from "../../src/game/browser/audio";
import { Icon } from "../../src/game/browser/Icon";
import { BoardView } from "../../src/game/browser/BoardView";
import { play, remaining, type Move } from "../../src/game/engine";
import { warmup } from "./warmup";
import type { Candidate } from "../../src/game/puzzles/verify";
import "../../src/app/style.css";
import "./preview.css";

type Entry = Candidate & { name: string };
function Game({
  entries,
  index,
  select,
  best,
  record,
  controls,
}: {
  controls: React.ReactNode;
  entries: Entry[];
  index: number;
  select: (i: number) => void;
  best?: number;
  record: (score: number) => void;
}) {
  const practice = index === entries.length;
  const { board, route, name } = practice ? warmup : entries[index];
  const [ready, setReady] = useState(false);
  const [assisted, setAssisted] = useState(false);
  const [summary, setSummary] = useState("");
  const [detail, setDetail] = useState("");
  const [history, setHistory] = useState([board.P]),
    [running, run] = useState(false),
    [step, setStep] = useState(-1);
  const pieces = history.at(-1)!,
    left = remaining(pieces);
  function reset() {
    setAssisted(false);
    setDetail("");
    setSummary("");
    run(false);
    setStep(-1);
    setHistory([board.P]);
  }
  function move(m: Move) {
    const next = play(board, pieces, m);
    if (!next) return;
    setHistory([...history, next.pieces]);
    setDetail(
      next.exit ? describeExit(pieces, next.pieces, remaining(board.P)) : "",
    );
    if (!running && remaining(next.pieces)) {
      if (next.exit) matchSound(pieces, next.pieces);
      else slideSound();
    }
    if (!remaining(next.pieces)) {
      if (assisted) setSummary("Replay complete");
      else {
        victorySound(history.length < (best ?? 0));
        setSummary(describeResult(history.length, best));
        if (best === undefined || history.length < best) record(history.length);
      }
    }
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
        <div className="eyebrow">
          Strategy preview · {practice ? "Warm-up" : "Level 0" + board.L}
        </div>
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
            value={practice ? "warmup" : index % 3}
            onChange={(e) =>
              select(
                e.target.value === "warmup"
                  ? entries.length
                  : (practice ? 0 : index - (index % 3)) +
                      Number(e.target.value),
              )
            }
          >
            {["A", "B", "C"].map((v, i) => (
              <option key={v} value={i}>
                Layout {v}
              </option>
            ))}
            <option value="warmup">Warm-up</option>
          </select>
        </nav>
      </section>
      <div className="tray">
        <BoardView
          level={board}
          pieces={pieces}
          onReady={setReady}
          disabled={!ready || running || !left}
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
            {detail || (
              <span>
                <strong>{left}</strong> left
              </span>
            )}
          </>
        ) : (
          <span>
            {!assisted && "Level complete! "}
            {summary}
          </span>
        )}
      </div>
      <div className="actions">
        <button
          disabled={running || history.length < 2}
          onClick={() => {
            setDetail("");
            setHistory((h) => h.slice(0, -1));
            setStep(-1);
          }}
        >
          <Icon name="undo" />
          Undo
        </button>
        <button onClick={reset}>
          <Icon name="restart" />
          Restart
        </button>
        <button
          disabled={!ready}
          className="primary"
          onClick={() => {
            if (step < 0 || step === route.length) {
              reset();
              setAssisted(true);
              setStep(0);
            }
            run(!running);
          }}
        >
          <Icon name={running ? "pause" : "play"} />
          {running
            ? "Pause"
            : step >= 0 && step < route.length
              ? "Resume"
              : "Replay"}
        </button>
      </div>
      {controls}
      <small>
        {practice ? "Free the red key" : "Seed " + entries[index].seed} ·
        Practice only
      </small>
    </main>
  );
}
function App({ entries }: { entries: Entry[] }) {
  const [index, select] = useState(0);
  const [records, setRecords] = useState<Record<number, number>>({});
  const [music, setMusic] = useState(false);
  const [effects, setEffects] = useState(true);
  return (
    <>
      <Soundtrack enabled={music} />
      <Game
        controls={
          <AudioSettings
            music={music}
            effects={effects}
            setMusic={setMusic}
            setEffects={setEffects}
          />
        }
        key={index}
        entries={entries}
        index={index}
        select={select}
        best={records[index]}
        record={(score) => setRecords((old) => ({ ...old, [index]: score }))}
      />
    </>
  );
}
declare const __PILOT_BOARDS__: Entry[];
createRoot(document.getElementById("root")!).render(
  <App entries={__PILOT_BOARDS__} />,
);
