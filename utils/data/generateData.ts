import * as fs from "fs";
import * as path from "path";
import { fitLogPolynomial } from "../polynomialFit";
import { upsertLocalSecret } from "./localSecrets";

/* Fits the rank curve from the cleaned dataset and writes the coefficients to
 NEXT_PUBLIC_MET_MODEL_COEFFICIENTS in .env (read by utils/metModel.ts).
 Run from the repo root: bun utils/data/generateData.ts
 Then update the GitHub Actions secret MET_MODEL_COEFFICIENTS used by deploys.
 Each year, point DATA_FILE at the new cleaned CSV ("Final Band Score,Rank"). */

const DATA_FILE = path.join(__dirname, "private", "met-responses-2026.csv");
const DEGREE = 3;

const rows = fs.readFileSync(DATA_FILE, "utf-8").trim().split("\n").slice(1);
const xValues: number[] = [];
const yValues: number[] = [];

for (const row of rows) {
  const [scoreStr, rankStr] = row.split(",");
  const score = Number(scoreStr);
  const rank = Number(rankStr);
  if (!Number.isFinite(score) || !Number.isInteger(rank) || rank < 1) {
    throw new Error(`Invalid row in ${DATA_FILE}: ${row}`);
  }
  xValues.push(score);
  yValues.push(rank);
}

const value = fitLogPolynomial(xValues, yValues, DEGREE).join(",");
upsertLocalSecret("NEXT_PUBLIC_MET_MODEL_COEFFICIENTS", value);
console.log(
  `Fitted on ${rows.length} points. Set GitHub secret MET_MODEL_COEFFICIENTS to:\n${value}`,
);
