import React, { useEffect, useRef } from "react";
import { mute } from "./audio";

export function Soundtrack({ enabled }: { enabled: boolean }) {
  const track = useRef<HTMLAudioElement>(null);
  useEffect(() => {
    const song = track.current!;
    if (!enabled) {
      song.pause();
      return;
    }
    // A saved preference may be restored before the first allowed interaction.
    const play = () => {
      if (!document.hidden && song.paused) void song.play().catch(() => {});
    };
    const sync = () => (document.hidden ? song.pause() : play());
    play();
    document.addEventListener("visibilitychange", sync);
    window.addEventListener("click", play);
    window.addEventListener("keydown", play);
    return () => {
      document.removeEventListener("visibilitychange", sync);
      window.removeEventListener("click", play);
      window.removeEventListener("keydown", play);
      song.pause();
    };
  }, [enabled]);
  return <audio ref={track} src="/slidepop.mp3" preload="none" loop />;
}
export function AudioSettings({
  music,
  effects,
  setMusic,
  setEffects,
}: {
  music: boolean;
  effects: boolean;
  setMusic: (v: boolean) => void;
  setEffects: (v: boolean) => void;
}) {
  return (
    <div className="audioSettings">
      <button
        aria-label="Music"
        aria-pressed={music}
        onClick={() => setMusic(!music)}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          aria-hidden="true"
          fill="currentColor"
        >
          <path d="M9 4L22 1V17A4 3 0 1 1 19 14V7L10 9V19A4 3 0 1 1 7 16V4Z" />
        </svg>
        Music · {music ? "On" : "Off"}
      </button>
      <button
        aria-label="Effects"
        aria-pressed={effects}
        onClick={() => {
          mute(effects);
          setEffects(!effects);
        }}
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          aria-hidden="true"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 9H7L12 4V20L7 15H3ZM16 9Q19 12 16 15M20 6Q25 12 20 18" />
        </svg>
        Effects · {effects ? "On" : "Off"}
      </button>
    </div>
  );
}
