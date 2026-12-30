import React from "react";
const iconPaths = {
  play: "M6 3L21 12L6 21Z",
  pause: "M7 4V20M17 4V20",
  undo: "M9 3L2 10L9 17M3 10H14Q21 10 21 17V20",
  restart: "M20 4V10H14M20 10A8.5 8.5 0 1 0 19.2 17",
  grid: "M3 5Q3 3 5 3H9V9H3ZM15 3H19Q21 3 21 5V9H15ZM3 15H9V21H5Q3 21 3 19ZM15 15H21V19Q21 21 19 21H15Z",
  hint: "M9 18H15M11 22H13M9 14Q5 11 6 7A6.2 6.2 0 0 1 18 7Q19 11 15 14ZM2 6L1 5M22 6L23 5M3 13L2 14M21 13L22 14",
  book: "M3 5Q7 3 12 6Q17 3 21 5V19Q17 17 12 20Q7 17 3 19ZM12 6V20",
  sound: "M3 9h4l5-5v16l-5-5H3zM16 9q3 3 0 6M19 5q6 7 0 14",
  muted: "M3 9h4l5-5v16l-5-5H3zM16 10l5 5m0-5-5 5",
  settings:
    "M10 2h4l.6 2.5 2 .9 2.3-1.1 2 3.4L19 9.5v5l1.9 1.8-2 3.4-2.3-1.1-2 .9L14 22h-4l-.6-2.5-2-.9-2.3 1.1-2-3.4L5 14.5v-5L3.1 7.7l2-3.4 2.3 1.1 2-.9zM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  close: "M6 6l12 12M6 18 18 6",
  star: "M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z",
};
export function Icon({ name }: { name: keyof typeof iconPaths }) {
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
