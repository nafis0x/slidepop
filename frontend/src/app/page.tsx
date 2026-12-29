"use client";
import { useEffect, useRef, useState } from "react";
import { chapters, profile as rules } from "../game/puzzles/profiles";
import data from "../game/levels.json";
import { Board, Piece, Move, play, expired, remaining } from "../game/engine";
import { describeExit, describeResult } from "../game/mastery";
import { BoardView } from "../game/browser/BoardView";
import { tutorials } from "../game/tutorials";
import { prepare, proposed } from "../game/puzzles/assign";
import { prepareNext } from "../game/puzzles/schedule";
import { prefetch } from "../game/puzzles/catalog";
import type { Layout } from "../game/puzzles/model";
import { assign, empty, load, Profile, save } from "../storage/save";
import {
  slideSound,
  victorySound,
  matchSound,
  mute,
  audioReady,
} from "../game/browser/audio";
const levels: Board[] = data;
const iconPaths = {
  undo: "M9 5 3 11l6 6M3 11h11q7 0 7 8",
  restart: "M4 4v6h6 M4 10a8.5 8.5 0 1 1 1 7",
  grid: "M4 4h6v6H4z M14 4h6v6h-6z M4 14h6v6H4z M14 14h6v6h-6z",
  hint: "M9 18h6m-5 3h4M9 15c0-2-4-3-4-7a7 7 0 1 1 14 0c0 4-4 5-4 7zM9 8q0-2 2-3",
  book: "M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14",
  sound: "M3 9h4l5-5v16l-5-5H3zM16 9q3 3 0 6M19 5q6 7 0 14",
  muted: "M3 9h4l5-5v16l-5-5H3zM16 10l5 5m0-5-5 5",
  settings:
    "M10 2h4l.6 2.5 2 .9 2.3-1.1 2 3.4L19 9.5v5l1.9 1.8-2 3.4-2.3-1.1-2 .9L14 22h-4l-.6-2.5-2-.9-2.3 1.1-2-3.4L5 14.5v-5L3.1 7.7l2-3.4 2.3 1.1 2-.9zM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  close: "M6 6l12 12M6 18 18 6",
  star: "M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z",
};
function Icon({ name }: { name: keyof typeof iconPaths }) {
  return (
    <svg
      className={"glyph glyph-" + name}
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill={name === "star" ? "#ffcd39" : "none"}
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d={iconPaths[name]} />
    </svg>
  );
}
type Run = { history: Piece[][]; moves: Move[] };
function fresh(b: Board): Run {
  return { history: [b.P], moves: [] };
}
function advance(r: Run, m: Move, p: Piece[]): Run {
  return { history: [...r.history, p], moves: [...r.moves, m] };
}
const pad = (i: number) => String(i).padStart(2, "0");
function Modal({
  title,
  close,
  children,
}: {
  title: string;
  close?: () => void;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    d.showModal();
    return () => d.close();
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        close?.();
      }}
    >
      {close && (
        <button aria-label="Close" className="close" onClick={close}>
          <Icon name="close" />
        </button>
      )}
      <h2>{title}</h2>
      {children}
    </dialog>
  );
}
export default function Home() {
  const [profile, setProfile] = useState(empty),
    [index, setIndex] = useState(0),
    [campaign, setCampaign] = useState(fresh(levels[0]));
  const [lesson, setLesson] = useState(-1),
    [practice, setPractice] = useState(fresh(levels[0])),
    [demo, setDemo] = useState(false);
  const [summary, setSummary] = useState("");
  const [menu, setMenu] = useState(""),
    [result, setResult] = useState(""),
    [feedback, setFeedback] = useState<string | { text: string; move: Move }>(
      "",
    ),
    [memory, setMemory] = useState(false);
  const [ready, setReady] = useState(false),
    [loaded, setLoaded] = useState(false),
    [painted, setPainted] = useState(false),
    [elapsed, setElapsed] = useState(0);
  const clock = useRef(0),
    paused = useRef(0),
    all = useRef(false),
    resumeLesson = useRef(false);
  const selection = useRef(0),
    pending = useRef<Layout | null>(null);
  const teaching = lesson >= 0,
    t = tutorials[lesson],
    board = teaching
      ? t.board
      : (profile.layouts?.[index]?.board ?? levels[index]),
    run = teaching ? practice : campaign;
  const pieces = run.history.at(-1)!,
    bomb = pieces.find((p) => p.bomb);
  const timed = !!(board.limit || (teaching && board.P.some((p) => p.bomb))),
    count = remaining(pieces);
  function update(p: Profile, reset = false) {
    setProfile(p);
    mute(!p.sound);
    if (!memory) save(p, reset).catch(() => setMemory(true));
  }
  useEffect(() => {
    let live = true;
    load()
      .then((p) => {
        if (!live) return;
        const level = p.layouts![p.last].board;
        let r = fresh(level);
        if (
          !level.limit &&
          p.run?.level === p.last &&
          p.run.revision === 3 &&
          Array.isArray(p.run.moves)
        ) {
          for (const m of p.run.moves) {
            const step = m && play(level, r.history.at(-1)!, m);
            if (!step || m.n !== 1 || !remaining(step.pieces)) {
              r = fresh(level);
              break;
            }
            r = advance(r, m, step.pieces);
          }
        }
        setCampaign(r);
        setIndex(p.last);
        setProfile(p);
        mute(!p.sound);
        setReady(!!level.limit);
      })
      .catch(() => {
        if (live) {
          const p = prepare(empty);
          setProfile(p);
          setCampaign(fresh(p.layouts![0].board));
          setMemory(true);
        }
      })
      .finally(() => {
        if (live) setLoaded(true);
      });
    return () => {
      live = false;
    };
  }, []);
  const suspended = teaching || menu === "tutorials";
  useEffect(() => {
    if (!timed || ready || result || demo || (!teaching && suspended)) return;
    function tick() {
      const ms = performance.now() - clock.current;
      setElapsed(ms);
      const reason = expired(board, pieces, ms);
      if (reason) setResult(reason);
    }
    const timer = setInterval(tick, 100);
    return () => clearInterval(timer);
  }, [board, pieces, ready, result, demo, suspended, teaching, timed]);
  useEffect(() => {
    if (loaded) void prefetch(index + 2);
  }, [index, loaded]);
  const stopPreparing = useRef(() => {});
  const tried = useRef(new Set<string>());
  useEffect(() => {
    const L = index + 1,
      seed = profile.seed;
    const mode = process.env.NEXT_PUBLIC_LIVE_PUZZLES;
    if (
      !loaded ||
      seed == null ||
      memory ||
      teaching ||
      L >= 30 ||
      profile.layouts?.[index + 1] ||
      (timed && !ready && !result) ||
      document.hidden
    )
      return;
    if (mode !== "pilot" || L > 3) return;
    const key = seed + "/" + L;
    if (tried.current.has(key)) return;
    tried.current.add(key);
    const stop = prepareNext(L, seed, (item) => {
      pending.current = item;
    });
    stopPreparing.current = stop;
    document.addEventListener("visibilitychange", stop, { once: true });
    return () => {
      document.removeEventListener("visibilitychange", stop);
      stop();
    };
  }, [
    loaded,
    index,
    profile.seed,
    memory,
    teaching,
    timed,
    ready,
    Boolean(timed && result),
  ]);
  async function choose(i: number, reset = false) {
    stopPreparing.current();
    if (reset) pending.current = null;
    const token = ++selection.current;
    const p = reset ? prepare(empty) : profile;
    let item = proposed(p, i, pending.current ?? undefined);
    if (!reset && !p.layouts?.[i] && !memory) {
      try {
        item = await assign(i + 1, item, p.seed!);
      } catch {
        if (token === selection.current) setMemory(true);
      }
    }
    if (token !== selection.current) return;
    pending.current = null;

    setIndex(i);
    setCampaign(fresh(item.board));
    setMenu("");
    setLesson(-1);
    setResult("");
    setElapsed(0);
    setFeedback("");
    setReady(!!item.board.limit);
    update(
      {
        ...p,
        layouts: { ...p.layouts, [i]: item },
        last: i,
        run: undefined,
        seen: !reset,
      },
      reset,
    );
  }
  function checkpoint(r: Run) {
    setCampaign(r);
    update({
      ...profile,
      seen: true,
      run: timed
        ? undefined
        : {
            level: index,
            moves: r.moves,
            revision: 3,
            layoutId: profile.layouts?.[index].id,
          },
    });
  }
  function beginTutorials() {
    if (!teaching && menu !== "tutorials") {
      paused.current = timed && !ready ? performance.now() - clock.current : 0;
      resumeLesson.current = ready;
      if (timed && !ready && expired(board, pieces, paused.current)) {
        setResult(expired(board, pieces, paused.current));
        return;
      }
    }
    setMenu("tutorials");
  }
  function back() {
    setLesson(-1);
    setMenu("");
    setResult("");
    setDemo(false);
    setReady(resumeLesson.current);
    setElapsed(paused.current);
    clock.current = performance.now() - paused.current;
    setFeedback("");
  }
  function teach(i: number, watch = true) {
    setLesson(i);
    setPractice(fresh(tutorials[i].board));
    setResult("");
    setMenu("");
    setFeedback("");
    setElapsed(0);
    setDemo(watch);
    setReady(false);
    clock.current = performance.now();
  }
  function skip() {
    if (all.current && lesson < 9) teach(lesson + 1);
    else back();
  }
  const [pointer, setPointer] = useState<{
    x: number;
    y: number;
    dx: number;
    dy: number;
  } | null>(null);
  const worker = useRef<Worker | null>(null);
  const suggestion = typeof feedback === "string" ? null : feedback;
  function clearSuggestion() {
    worker.current?.terminate();
    worker.current = null;
    setFeedback("");
  }
  useEffect(
    () => () => {
      worker.current?.terminate();
      worker.current = null;
    },
    [pieces, menu, result],
  );
  function hint() {
    stopPreparing.current();
    worker.current?.terminate();
    const w = new Worker(
      new URL("../workers/hints.worker.ts", import.meta.url),
    );
    worker.current = w;
    setFeedback("Looking for a route…");
    w.onerror = () => {
      if (worker.current === w)
        setFeedback("Hint unavailable. Try undoing a move.");
    };
    w.onmessage = (e) => {
      if (worker.current !== w) return;
      const m: Move | null = e.data;
      const p = pieces.find((q) => q.id === m?.id);
      if (m && p && play(board, pieces, m)) {
        const [x, y] = p.cells[0];
        const direction = (
          { R: "right", L: "left", D: "down", U: "up" } as Record<
            string,
            string
          >
        )[m.d];
        setFeedback({
          move: m,
          text:
            "Move " +
            p.color +
            " at row " +
            (y + 1) +
            ", column " +
            (x + 1) +
            " " +
            direction +
            " " +
            m.n +
            " step" +
            (m.n === 1 ? "" : "s") +
            ".",
        });
      } else setFeedback("No route found in time. Try Undo or Restart.");
      w.terminate();
    };
    w.postMessage({
      level: board,
      pieces,
      layoutId: profile.layouts?.[index]?.id,
      moves: run.moves,
    });
  }
  useEffect(() => {
    setPointer(null);
    if (!demo || !t || menu) return;
    let r = fresh(t.board),
      i = 0,
      timeout: number;
    function show() {
      if (i === t.moves.length) {
        timeout = window.setTimeout(() => teach(lesson, false), 700);
        return;
      }
      const m = t.moves[i++],
        b = r.history.at(-1)!,
        cell = b.find((p) => p.id === m.id)!.cells[0];
      const [dx, dy] = (
        { R: [1, 0], L: [-1, 0], U: [0, -1], D: [0, 1] } as Record<
          string,
          number[]
        >
      )[m.d];
      setPointer({ x: cell[0], y: cell[1], dx: dx * m.n, dy: dy * m.n });
      timeout = window.setTimeout(() => {
        const step = play(t.board, b, m)!;
        r = advance(r, m, step.pieces);
        setPractice(r);
        setPointer(null);
        timeout = window.setTimeout(show, 420);
      }, 1000);
    }
    setPractice(r);
    timeout = window.setTimeout(show, 650);
    return () => clearTimeout(timeout);
  }, [demo, t, menu, lesson]);
  function move(m: Move) {
    if (result || menu || ready || demo) return;
    const ms = timed ? performance.now() - clock.current : 0;
    const failure = expired(board, pieces, ms);
    if (failure) {
      setResult(failure);
      return;
    }
    const step = play(board, pieces, m, ms);
    if (!step) {
      slideSound("stop");
      setFeedback("Blocked. Check the path and the symbol.");
      return;
    }
    const next = advance(run, m, step.pieces);
    setFeedback(
      !teaching && step.exit
        ? describeExit(pieces, step.pieces, remaining(board.P))
        : "",
    );
    if (teaching) setPractice(next);
    else setCampaign(next);
    if (remaining(step.pieces)) {
      if (step.exit) matchSound();
      else slideSound();
      if (!teaching) checkpoint(next);
      return;
    }
    if (!teaching)
      setSummary(describeResult(next.moves.length, profile.swipeBest[index]));
    victorySound();
    setResult("win");
    if (teaching)
      update({
        ...profile,
        seen: true,
        lessons: Array.from(new Set([...profile.lessons, lesson])),
      });
    else
      update({
        ...profile,
        seen: true,
        run: undefined,
        recordIds: {
          ...profile.recordIds,
          [index]: profile.layouts![index].id,
        },
        swipeBest: {
          ...profile.swipeBest,
          [index]: Math.min(
            profile.swipeBest[index] ?? Infinity,
            next.moves.length,
          ),
        },
        best: {
          ...profile.best,
          [index]: Math.min(profile.best[index] ?? Infinity, next.moves.length),
        },
      });
  }
  function undo() {
    if (!run.moves.length || result || demo) return;
    const r = {
      history: run.history.slice(0, -1),
      moves: run.moves.slice(0, -1),
    };
    if (teaching) setPractice(r);
    else checkpoint(r);
    setFeedback("");
    slideSound();
  }
  const restart = () => (teaching ? teach(lesson, false) : choose(index));
  const win = result === "win",
    left = Math.max(0, Math.ceil((board.limit ?? 0) - elapsed / 1000));
  const chapter = rules(index + 1).chapter;
  const intro = !profile.seen && !teaching;
  if (!loaded) return <main>Opening Slidepop…</main>;
  return (
    <div className={profile.quiet ? "quiet" : ""}>
      <header>
        <button
          className="brand"
          aria-label="Slidepop levels"
          onClick={() => (teaching ? back() : setMenu("levels"))}
        >
          <i>
            <b />
            <b />
            <b />
            <b />
          </i>
          Slidepop
        </button>
        <nav>
          {!teaching && (
            <button onClick={() => setMenu("levels")} aria-label="Levels">
              <Icon name="grid" />
              <span>Levels</span>
            </button>
          )}
          <button aria-label="Tutorials" onClick={beginTutorials}>
            <Icon name="book" />
            <span>Tutorials</span>
          </button>
          <button
            aria-label="Sound"
            aria-pressed={profile.sound}
            onClick={() => {
              update({ ...profile, sound: !profile.sound });
              slideSound();
            }}
          >
            <Icon name={profile.sound ? "sound" : "muted"} />
          </button>
          <button aria-label="Settings" onClick={() => setMenu("settings")}>
            <Icon name="settings" />
          </button>
        </nav>
      </header>
      <main>
        <section className={!teaching && index === 0 ? "opening" : undefined}>
          <div className="eyebrow">
            {teaching
              ? "Lesson " +
                pad(lesson + 1) +
                " / 10 · " +
                (demo ? "Watch" : "Your turn")
              : "Level " + pad(index + 1) + " / 30 · " + chapter.name}
          </div>
          <h1
            data-layout={teaching ? undefined : profile.layouts?.[index]?.id}
            data-source={profile.layouts?.[index]?.source}
          >
            {board.title}
          </h1>
          <p aria-live="polite">
            {suggestion ? (
              <mark className="hintText">{suggestion.text}</mark>
            ) : (
              (typeof feedback === "string" && feedback) ||
              (teaching ? t.tip : chapter.help)
            )}
          </p>
          {intro && (
            <div className="intro">
              <button
                onClick={() => {
                  beginTutorials();
                  all.current = true;
                  teach(0);
                  update({ ...profile, seen: true });
                }}
              >
                Show me how
              </button>
              <button onClick={() => update({ ...profile, seen: true })}>
                Skip and play
              </button>
            </div>
          )}
          {timed && (
            <div className="time">
              {board.limit &&
                "Time " + Math.floor(left / 60) + ":" + pad(left % 60)}{" "}
              {bomb &&
                " · Fuse " +
                  Math.max(0, Math.ceil(bomb.bomb! - elapsed / 1000)) +
                  "s"}
            </div>
          )}
        </section>
        <div className="tray">
          <BoardView
            onReady={setPainted}
            level={board}
            pieces={pieces}
            hint={teaching ? undefined : suggestion?.move}
            clearHint={clearSuggestion}
            move={move}
            disabled={!painted || !!menu || !!result || ready || demo}
            quiet={profile.quiet}
          />
          {pointer && (
            <i
              className="finger"
              style={
                {
                  left: ((pointer.x + 1.08) / 6.16) * 100 + "%",
                  top: ((pointer.y + 1.08) / 6.16) * 100 + "%",
                  transform:
                    "translate(" +
                    pointer.dx * 5 +
                    "cqw," +
                    pointer.dy * 5 +
                    "cqw)",
                  "--dx": pointer.dx * 16.23 + "cqw",
                  "--dy": pointer.dy * 16.23 + "cqw",
                } as React.CSSProperties
              }
            />
          )}
        </div>
        <div className="stats" aria-live="polite">
          <span>
            <strong>{run.moves.length}</strong>{" "}
            {run.moves.length === 1 ? "Move" : "Moves"}
          </span>
          <span>
            <strong>{count}</strong> Blocks left
          </span>
          {!teaching && profile.swipeBest[index] && (
            <span>Best {profile.swipeBest[index]}</span>
          )}
        </div>
        <div className="actions">
          {teaching ? (
            <>
              <button onClick={() => teach(lesson, !demo)}>
                {demo ? "Try now" : "Replay demo"}
              </button>
              <button onClick={skip}>Skip lesson</button>
              <button onClick={back}>
                {all.current ? "Skip all" : "Back to game"}
              </button>
            </>
          ) : (
            <>
              <button disabled={!run.moves.length} onClick={undo}>
                <Icon name="undo" />
                Undo
              </button>
              {!timed && (
                <button onClick={hint}>
                  <Icon name="hint" />
                  Hint
                </button>
              )}
              <button className="primary" onClick={restart}>
                <Icon name="restart" />
                Restart
              </button>
            </>
          )}
        </div>
        {memory && (
          <small role="alert">Progress is saved only for this session.</small>
        )}
      </main>

      {result ? (
        <Modal
          title={
            win
              ? teaching
                ? "Lesson complete!"
                : index === 29
                  ? "Campaign complete!"
                  : "Level complete!"
              : result
          }
        >
          {win && (
            <div className="prize">
              <Icon name="star" />
              <div className="confetti" aria-hidden>
                {Array.from({ length: 22 }, (_, i) => (
                  <i
                    key={i}
                    style={{
                      left: ((i * 47) % 100) + "%",
                      background: ["#ff6357", "#6557f4", "#1abc85", "#ffab19"][
                        i % 4
                      ],
                      animationDelay: i * 30 + "ms",
                    }}
                  />
                ))}
              </div>
            </div>
          )}
          <p>
            {board.title} ·{" "}
            {win && !teaching ? summary : run.moves.length + " moves"}
          </p>
          {win && (teaching ? lesson < 9 : index < 29) && (
            <button
              className="primary"
              onClick={() => (teaching ? teach(lesson + 1) : choose(index + 1))}
            >
              {teaching ? "Next lesson" : "Next level"}
            </button>
          )}
          <button onClick={restart}>{win ? "Play again" : "Retry"}</button>
          <button
            onClick={() => {
              if (teaching) back();
              else {
                choose(index);
                setMenu("levels");
              }
            }}
          >
            {teaching ? "Back to game" : "Levels"}
          </button>
        </Modal>
      ) : menu === "levels" ? (
        <Modal title="Choose a level" close={() => setMenu("")}>
          <p>
            {Object.keys(profile.best).length} of 30 cleared · Saved on this
            browser
          </p>
          {chapters.map((c) => (
            <div key={c.name} className="chapter">
              <b>{c.name}</b>
              <div>
                {levels.slice(c.first - 1, c.last).map(({ L, title }) => (
                  <button
                    key={L}
                    title={title}
                    className={
                      L - 1 === index
                        ? "primary"
                        : profile.best[L - 1]
                          ? "won"
                          : ""
                    }
                    disabled={L > 1 && !profile.best[L - 2] && L - 1 !== index}
                    onClick={() =>
                      L - 1 === index ? setMenu("") : choose(L - 1)
                    }
                  >
                    {pad(L)}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </Modal>
      ) : menu === "tutorials" ? (
        <Modal title="Tutorials" close={back}>
          <p>Watch each move, then try it yourself. Your game is paused.</p>
          <button
            className="primary"
            onClick={() => {
              all.current = true;
              teach(0);
            }}
          >
            Play all
          </button>
          {tutorials.map(({ board: b }, i) => (
            <button
              key={i}
              onClick={() => {
                all.current = false;
                teach(i);
              }}
            >
              {pad(i + 1)} · {b.title}
              {profile.lessons.includes(i) ? " · Done" : ""}
            </button>
          ))}
          <button onClick={back}>Back to game</button>
        </Modal>
      ) : menu === "settings" ? (
        <Modal title="Settings" close={() => setMenu("")}>
          <button onClick={() => update({ ...profile, quiet: !profile.quiet })}>
            Reduced motion · {profile.quiet ? "On" : "Off"}
          </button>
          <button onClick={() => update({ ...profile, sound: !profile.sound })}>
            Sound · {profile.sound ? "On" : "Off"}
          </button>
          <p>
            Swipe or flick a block to move one square. Swipe outward at a
            matching gate to exit. Linked pieces move together. With a keyboard,
            use Tab to select a block and arrows to move it.
          </p>
          <p>Progress stays in this browser. Clearing site data removes it.</p>
          {!teaching && (
            <button onClick={() => setMenu("reset")}>Reset progress</button>
          )}
        </Modal>
      ) : menu === "reset" ? (
        <Modal title="Erase progress?" close={() => setMenu("")}>
          <p>This clears all local levels, lessons and records.</p>
          <button onClick={() => setMenu("")}>Cancel</button>
          <button
            onClick={() => {
              choose(0, true);
            }}
          >
            Erase everything
          </button>
        </Modal>
      ) : ready ? (
        <Modal title={board.title}>
          <p>
            {board.limit} seconds to finish. Clear the bomb within {bomb?.bomb}{" "}
            seconds.
          </p>
          <button
            className="primary"
            disabled={!painted}
            onClick={() => {
              audioReady();
              clock.current = performance.now();
              setReady(false);
            }}
          >
            Start timer
          </button>
          <button onClick={beginTutorials}>Tutorials</button>
          <button onClick={() => setMenu("levels")}>Levels</button>
        </Modal>
      ) : null}
    </div>
  );
}
