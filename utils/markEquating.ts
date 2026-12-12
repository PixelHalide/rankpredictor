// Percentile ("equipercentile") equating of MET marks between two years.
//
// A mark that sits at percentile p among this year's site users is treated as
// equivalent to the mark at percentile p among last year's site users. Paper
// difficulty moves everyone's marks, so matching percentiles cancels it out;
// the site's audience skew is the same in both years, so it cancels too.

export type EquatingKnot = readonly [fromMarks: number, toMarks: number];

const MIN_MARKS = 0;
const MAX_MARKS = 240;

/** Value at fraction p (0..1) of an ascending array, linearly interpolated. */
export function quantile(sorted: readonly number[], p: number): number {
  if (sorted.length === 0) throw new Error("quantile of an empty sample");
  const position = Math.min(Math.max(p, 0), 1) * (sorted.length - 1);
  const lower = Math.floor(position);
  const upper = Math.ceil(position);
  return sorted[lower] + (sorted[upper] - sorted[lower]) * (position - lower);
}

/** Quantiles at every whole percentile 0..100 (101 values). */
export function percentileTable(values: readonly number[]): number[] {
  const sorted = [...values].sort((a, b) => a - b);
  return Array.from({ length: 101 }, (_, p) => quantile(sorted, p / 100));
}

export interface BuildEquatingOptions {
  /** Shifts fade linearly to zero over this many percentiles at each end,
   * where only a handful of people define the quantiles. */
  tailFadePercentiles?: number;
  /** Half-width (in percentiles) of the moving average applied to shifts. */
  smoothingHalfWidth?: number;
}

/**
 * Builds knots mapping this year's marks to last year's equivalent marks.
 * Both inputs are percentile tables (101 values, from `percentileTable`).
 */
export function buildEquating(
  currentTable: readonly number[],
  baselineTable: readonly number[],
  {
    tailFadePercentiles = 5,
    smoothingHalfWidth = 2,
  }: BuildEquatingOptions = {},
): EquatingKnot[] {
  if (currentTable.length !== 101 || baselineTable.length !== 101) {
    throw new Error("percentile tables must have 101 entries (p = 0..100)");
  }

  const rawShift = (p: number) => baselineTable[p] - currentTable[p];
  const knots: [number, number][] = [];

  for (let p = 1; p <= 99; p++) {
    const window: number[] = [];
    for (let q = p - smoothingHalfWidth; q <= p + smoothingHalfWidth; q++) {
      if (q >= 1 && q <= 99) window.push(rawShift(q));
    }
    const shift = window.reduce((sum, s) => sum + s, 0) / window.length;
    const weight = Math.min(
      1,
      p / tailFadePercentiles,
      (100 - p) / tailFadePercentiles,
    );
    knots.push([currentTable[p], currentTable[p] + weight * shift]);
  }

  // Marks are integers, so many percentiles share a mark: average them.
  const grouped = new Map<number, number[]>();
  for (const [from, to] of knots) {
    grouped.set(from, [...(grouped.get(from) ?? []), to]);
  }
  const merged = [...grouped.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([from, tos]): [number, number] => [
      from,
      tos.reduce((sum, t) => sum + t, 0) / tos.length,
    ]);

  // A higher mark must never map to a lower equivalent mark.
  for (let i = 1; i < merged.length; i++) {
    merged[i][1] = Math.max(merged[i][1], merged[i - 1][1]);
  }
  return merged.map(([from, to]) => [round2(from), round2(clampMarks(to))]);
}

/** Maps marks through the knots (piecewise linear). Outside the knot range
 * the nearest end knot's shift applies, which tail fading keeps near zero. */
export function equateMarks(
  marks: number,
  knots: readonly EquatingKnot[],
): number {
  if (knots.length === 0) return marks;
  const [firstFrom, firstTo] = knots[0];
  const [lastFrom, lastTo] = knots[knots.length - 1];
  if (marks <= firstFrom) return clampMarks(marks + (firstTo - firstFrom));
  if (marks >= lastFrom) return clampMarks(marks + (lastTo - lastFrom));

  let i = 1;
  while (knots[i][0] < marks) i++;
  const [x0, y0] = knots[i - 1];
  const [x1, y1] = knots[i];
  return clampMarks(y0 + ((y1 - y0) * (marks - x0)) / (x1 - x0));
}

export function serializeEquating(knots: readonly EquatingKnot[]): string {
  return knots.map(([from, to]) => `${from}:${to}`).join(",");
}

export function parseEquating(raw: string): EquatingKnot[] {
  const knots = raw.split(",").map((pair): EquatingKnot => {
    const [from, to] = pair.split(":").map((v) => Number(v.trim()));
    if (!Number.isFinite(from) || !Number.isFinite(to)) {
      throw new Error(`Malformed equating knot "${pair}"`);
    }
    return [from, to];
  });
  for (let i = 1; i < knots.length; i++) {
    if (knots[i][0] <= knots[i - 1][0] || knots[i][1] < knots[i - 1][1]) {
      throw new Error("Equating knots must be increasing");
    }
  }
  return knots;
}

function clampMarks(marks: number): number {
  return Math.min(MAX_MARKS, Math.max(MIN_MARKS, marks));
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}
