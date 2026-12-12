import { equateMarks, parseEquating, type EquatingKnot } from "./markEquating";
import { predictMETRank, type PredictionResult } from "./metPrediction";

const COEFFICIENTS_RAW = process.env.NEXT_PUBLIC_MET_MODEL_COEFFICIENTS;
const EQUATING_RAW = process.env.NEXT_PUBLIC_MET_MARK_EQUATING;

export function parseCoefficients(raw: string | undefined): number[] {
  if (!raw) {
    throw new Error("NEXT_PUBLIC_MET_MODEL_COEFFICIENTS is not configured.");
  }
  const coefficients = raw.split(",").map((value) => Number(value.trim()));
  if (
    coefficients.length < 2 ||
    coefficients.some((c) => !Number.isFinite(c))
  ) {
    throw new Error("NEXT_PUBLIC_MET_MODEL_COEFFICIENTS is malformed.");
  }
  return coefficients;
}

let model: { coefficients: number[]; equating: EquatingKnot[] } | null = null;

function loadModel() {
  model ??= {
    coefficients: parseCoefficients(COEFFICIENTS_RAW),
    equating: EQUATING_RAW ? parseEquating(EQUATING_RAW) : [],
  };
  return model;
}

export function rankFromBandScore(bandScore: number): number {
  const { coefficients } = loadModel();
  return Math.round(
    Math.exp(
      coefficients.reduce(
        (sum, coefficient, power) => sum + coefficient * bandScore ** power,
        0,
      ),
    ),
  );
}

export function predictMET(
  boardPercentage: number,
  metMarks: number,
): PredictionResult {
  const { equating } = loadModel();
  return predictMETRank(
    boardPercentage,
    metMarks,
    rankFromBandScore,
    equateMarks(metMarks, equating),
  );
}
