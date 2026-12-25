import { it, expect, vi } from "vitest";
import { prepareNext } from "../src/game/puzzles/schedule";
it("no work past level 30, deadline or cancellation", () => {
  vi.useFakeTimers();
  const terminate = vi.fn(),
    receive = vi.fn();
  const w = { terminate, postMessage: vi.fn(), onmessage: vi.fn() };
  const create = () => w as unknown as Worker;
  prepareNext(30, 1, receive, create);
  expect(w.postMessage).not.toHaveBeenCalled();
  const cancel = prepareNext(1, 1, receive, create);
  expect(w.postMessage).toHaveBeenCalledOnce();
  vi.advanceTimersByTime(2000);
  expect(terminate).toHaveBeenCalledOnce();
  cancel();
  w.onmessage({ data: {} });
  expect(receive).not.toHaveBeenCalled();
  vi.useRealTimers();
});

import { layout } from "../src/game/puzzles/model";
import levels from "../src/game/levels.json";
it("valid delayed reply cannot replace the campaign after cancellation", () => {
  const item = layout(levels[1], 77, "worker"),
    receive = vi.fn();
  const w = { terminate: vi.fn(), postMessage: vi.fn(), onmessage: vi.fn() };
  const stop = prepareNext(1, 33, receive, () => w as unknown as Worker);
  const { token } = w.postMessage.mock.calls[0][0];
  stop();
  w.onmessage({ data: { item, token } });
  expect(receive).not.toHaveBeenCalled();
});
