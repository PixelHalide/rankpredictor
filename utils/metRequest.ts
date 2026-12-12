export type PredictionQuery =
  | { ok: true; metMarks: number; boardPercentage: number }
  | { ok: false; message: string };

function parseNumericParam(value: string | null): number | null {
  if (value === null || value.trim() === "") return null;
  const numberValue = Number(value);
  return Number.isFinite(numberValue) ? numberValue : null;
}

export function parsePredictionQuery(
  searchParams: URLSearchParams,
): PredictionQuery {
  const metMarks = parseNumericParam(searchParams.get("met"));
  const boardPercentage = parseNumericParam(searchParams.get("boards"));

  if (metMarks === null || boardPercentage === null) {
    return { ok: false, message: "met and boards are required numbers." };
  }
  if (metMarks < 0 || metMarks > 240) {
    return { ok: false, message: "met must be between 0 and 240." };
  }
  if (boardPercentage < 0 || boardPercentage > 100) {
    return { ok: false, message: "boards must be between 0 and 100." };
  }
  return { ok: true, metMarks, boardPercentage };
}
