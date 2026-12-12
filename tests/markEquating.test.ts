import { describe, expect, test } from "bun:test";
import {
  buildEquating,
  equateMarks,
  parseEquating,
  percentileTable,
  serializeEquating,
} from "../utils/markEquating";
import { predictMETRank } from "../utils/metPrediction";

// Deterministic spread of integer marks, roughly bell-shaped around 110.
function cohort(shift: number): number[] {
  const marks: number[] = [];
  for (let i = 0; i < 4000; i++) {
    const u = (i + 0.5) / 4000;
    const z = Math.log(u / (1 - u)) * 0.6;
    marks.push(Math.round(Math.min(240, Math.max(0, 110 + 35 * z + shift))));
  }
  return marks;
}

describe("buildEquating", () => {
  test("a uniformly harder paper maps marks back up by the shift", () => {
    const knots = buildEquating(
      percentileTable(cohort(-15)),
      percentileTable(cohort(0)),
    );
    expect(equateMarks(95, knots)).toBeCloseTo(110, 0);
    expect(equateMarks(70, knots)).toBeCloseTo(85, 0);
  });

  test("the same distribution both years is (near) identity", () => {
    const knots = buildEquating(
      percentileTable(cohort(0)),
      percentileTable(cohort(0)),
    );
    for (const marks of [40, 110, 180]) {
      expect(Math.abs(equateMarks(marks, knots) - marks)).toBeLessThan(0.5);
    }
  });

  test("shifts fade out at the extremes where few people define percentiles", () => {
    const knots = buildEquating(
      percentileTable(cohort(-15)),
      percentileTable(cohort(0)),
    );
    const [topFrom, topTo] = knots[knots.length - 1];
    expect(topTo - topFrom).toBeLessThan(15 * 0.3);
    expect(equateMarks(240, knots)).toBeLessThanOrEqual(240);
  });

  test("mapping is monotone even when percentile shifts are noisy", () => {
    const noisyBaseline = percentileTable(cohort(0)).map(
      (v, p) => v + (p % 2 ? 6 : -6),
    );
    const knots = buildEquating(percentileTable(cohort(0)), noisyBaseline);
    for (let i = 1; i < knots.length; i++) {
      expect(knots[i][1]).toBeGreaterThanOrEqual(knots[i - 1][1]);
    }
  });
});

describe("equating secret format", () => {
  test("round-trips through serialize/parse", () => {
    const knots = buildEquating(
      percentileTable(cohort(-10)),
      percentileTable(cohort(0)),
    );
    expect(parseEquating(serializeEquating(knots))).toEqual(knots);
  });

  test("rejects malformed or decreasing knots instead of guessing", () => {
    expect(() => parseEquating("90:100,abc")).toThrow();
    expect(() => parseEquating("90:100,80:110")).toThrow();
    expect(() => parseEquating("90:100,100:95")).toThrow();
  });
});

const rankFromScore = (score: number) => Math.round(100000 / score);

describe("predictMETRank with adjusted marks", () => {
  test("rank uses the adjusted marks but the shown score uses the real ones", () => {
    const result = predictMETRank(90, 120, rankFromScore, 140);
    expect(result.avgScore).toBeCloseTo((50 + 90) / 2);
    expect(result.predictedRank).toBe(
      rankFromScore(((140 / 240) * 100 + 90) / 2),
    );
  });
});
