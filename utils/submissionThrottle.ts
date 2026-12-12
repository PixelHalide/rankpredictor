// Decides whether a "Predict" press should be stored. Only rapid repeats of the
// same board % + MET pair are skipped. Re-entering the same marks later (e.g. the
// expected marks again once results are out) must be stored, because results-day
// analysis takes each person's first entry inside the results window.

export const RESEND_AFTER_MS = 30 * 60 * 1000;
const SENT_KEY = "rankpredictor:met2027:sent";

export type Store = Pick<Storage, "getItem" | "setItem">;

/** Used when localStorage is unavailable: nothing is remembered. */
export const NO_STORE: Store = { getItem: () => null, setItem: () => {} };

// board|met -> time it was last sent (ms).
function read(store: Store): Record<string, number> {
  try {
    const parsed: unknown = JSON.parse(store.getItem(SENT_KEY) ?? "{}");
    if (
      typeof parsed !== "object" ||
      parsed === null ||
      Array.isArray(parsed)
    ) {
      return {};
    }
    return Object.fromEntries(
      Object.entries(parsed).filter(
        (entry): entry is [string, number] => typeof entry[1] === "number",
      ),
    );
  } catch {
    return {};
  }
}

function write(
  store: Store,
  now: number,
  update: (sent: Record<string, number>) => void,
) {
  try {
    const sent = Object.fromEntries(
      Object.entries(read(store)).filter(
        ([, at]) => now - at < RESEND_AFTER_MS,
      ),
    );
    update(sent);
    store.setItem(SENT_KEY, JSON.stringify(sent));
  } catch {
    // Storage blocked or full: every press is sent; analysis dedupes per person.
  }
}

const keyOf = (boards: number, met: number) => `${boards}|${met}`;

/** Returns true (and marks the pair as sent) if this press should be stored. */
export function claimSend(
  store: Store,
  boards: number,
  met: number,
  now: number,
): boolean {
  const key = keyOf(boards, met);
  const lastSent = read(store)[key];
  if (lastSent !== undefined && now - lastSent < RESEND_AFTER_MS) return false;
  write(store, now, (sent) => {
    sent[key] = now;
  });
  return true;
}

/** Forget a claimed send that failed, so the next press retries it. */
export function releaseSend(
  store: Store,
  boards: number,
  met: number,
  now: number,
): void {
  write(store, now, (sent) => {
    delete sent[keyOf(boards, met)];
  });
}
