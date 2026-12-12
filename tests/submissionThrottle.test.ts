import { describe, expect, test } from "bun:test";
import {
  claimSend,
  NO_STORE,
  releaseSend,
  RESEND_AFTER_MS,
  type Store,
} from "../utils/submissionThrottle";

function memoryStore(): Store {
  const data = new Map<string, string>();
  return {
    getItem: (k) => data.get(k) ?? null,
    setItem: (k, v) => void data.set(k, v),
  };
}

const T0 = Date.UTC(2027, 3, 15, 9, 0); // results-day afternoon (IST)

describe("claimSend", () => {
  test("a rapid repeat of the same marks is skipped", () => {
    const store = memoryStore();
    expect(claimSend(store, 92, 160, T0)).toBe(true);
    expect(claimSend(store, 92, 160, T0 + 1000)).toBe(false);
  });

  test("the same marks re-entered after the window are stored again", () => {
    // e.g. expected marks entered before results, then confirmed after.
    const store = memoryStore();
    expect(claimSend(store, 92, 160, T0)).toBe(true);
    expect(claimSend(store, 92, 160, T0 + RESEND_AFTER_MS)).toBe(true);
  });

  test("different marks are always stored", () => {
    const store = memoryStore();
    expect(claimSend(store, 92, 160, T0)).toBe(true);
    expect(claimSend(store, 92, 161, T0 + 1000)).toBe(true);
    expect(claimSend(store, 91, 160, T0 + 2000)).toBe(true);
  });

  test("a failed send is released so the next press retries it", () => {
    const store = memoryStore();
    expect(claimSend(store, 92, 160, T0)).toBe(true);
    releaseSend(store, 92, 160, T0 + 500);
    expect(claimSend(store, 92, 160, T0 + 1000)).toBe(true);
  });

  test("expired entries are pruned instead of accumulating", () => {
    const store = memoryStore();
    for (let met = 0; met < 50; met++) claimSend(store, 90, met, T0);
    claimSend(store, 90, 200, T0 + RESEND_AFTER_MS + 1);
    expect(
      Object.keys(
        JSON.parse(store.getItem("rankpredictor:met2027:sent") ?? "{}"),
      ),
    ).toEqual(["90|200"]);
  });

  test("corrupt or blocked storage never stops a send", () => {
    const corrupt = memoryStore();
    corrupt.setItem("rankpredictor:met2027:sent", "not json");
    expect(claimSend(corrupt, 92, 160, T0)).toBe(true);
    const throwing: Store = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    };
    expect(claimSend(throwing, 92, 160, T0)).toBe(true);
    expect(claimSend(NO_STORE, 92, 160, T0)).toBe(true);
    expect(claimSend(NO_STORE, 92, 160, T0 + 1)).toBe(true);
  });
});
