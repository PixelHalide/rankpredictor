import * as fs from "fs";
import * as path from "path";
import {
  buildEquating,
  percentileTable,
  serializeEquating,
} from "../markEquating";
import { upsertLocalSecret } from "./localSecrets";
import {
  firstEntryPerPerson,
  loadSubmissions,
  parseIst,
  type PersonIdentity,
} from "./submissions";

/*
 Paper-difficulty adjustment from results-day submissions. Run from repo root.

 1. Baseline (done once per year, from that year's attempt-1 results day):
    bun utils/data/difficulty.ts baseline <export> --from 2026-04-16T15:00 --to 2026-04-17T03:00

 2. On the next year's attempt-1 results day, once the spike has passed:
    bun utils/data/difficulty.ts compare <export> --from 2027-04-15T15:00 --to 2027-04-16T03:00
    Prints a difficulty report.

 Times are IST. <export> is a submissions CSV or a mongodump .archive[.gz].
 The baseline holds only percentile tables (no rows).
*/

const BASELINE_FILE = path.join(
  __dirname,
  "private",
  "met-attempt1-baseline.json",
);
const MIN_PEOPLE = 1000;
// Kolmogorov-Smirnov distance above which board % distributions differ enough
// that the site's audience (not just the paper) may have changed.
const AUDIENCE_WARN_KS = 0.08;

interface Baseline {
  label: string;
  // How people were counted; a comparison must use the same rule (see
  // PersonIdentity). The 2026 baseline predates client IDs, so it is "browser".
  identity: PersonIdentity;
  people: number;
  window: { from: string; to: string };
  metMarks: number[];
  boardPercentage: number[];
}

function isPersonIdentity(value: unknown): value is PersonIdentity {
  return value === "browser" || value === "clientId";
}

function args() {
  const [command, file, ...rest] = process.argv.slice(2);
  const flag = (name: string) => {
    const i = rest.indexOf(`--${name}`);
    return i >= 0 ? rest[i + 1] : undefined;
  };
  const from = flag("from");
  const to = flag("to");
  if (!["baseline", "compare"].includes(command) || !file || !from || !to) {
    console.error(
      "Usage: bun utils/data/difficulty.ts <baseline|compare> <export> --from <IST> --to <IST> [--write]",
    );
    process.exit(1);
  }
  const identity = flag("identity") ?? "browser";
  if (!isPersonIdentity(identity)) {
    console.error('--identity must be "browser" or "clientId".');
    process.exit(1);
  }
  return {
    command,
    file,
    from,
    to,
    identity,
    write: rest.includes("--write"),
  };
}

function loadPeople(
  submissions: ReturnType<typeof loadSubmissions>,
  identity: PersonIdentity,
) {
  const people = firstEntryPerPerson(
    submissions,
    parseIst(from),
    parseIst(to),
    identity,
  );
  if (people.length < MIN_PEOPLE) {
    throw new Error(
      `Only ${people.length} people in ${from} → ${to} IST (need ${MIN_PEOPLE}). Check the window and that logging was up.`,
    );
  }
  return people;
}

const cdf = (table: number[], x: number) =>
  table.filter((v) => v <= x).length / table.length;

// Largest gap between two empirical CDFs given as percentile tables.
function ksDistance(a: number[], b: number[]): number {
  return Math.max(...[...a, ...b].map((x) => Math.abs(cdf(a, x) - cdf(b, x))));
}

const { command, file, from, to, identity: identityFlag, write } = args();
const submissions = loadSubmissions(file);
const baseline: Baseline | null =
  command === "compare"
    ? JSON.parse(fs.readFileSync(BASELINE_FILE, "utf-8"))
    : null;
if (baseline && !isPersonIdentity(baseline.identity)) {
  throw new Error(`${BASELINE_FILE} is missing "identity"; rebuild it.`);
}
// Compare like with like: count people the way the baseline did.
const identity = baseline?.identity ?? identityFlag;
const people = loadPeople(submissions, identity);
const metTable = percentileTable(people.map((p) => p.metMarks));
const boardTable = percentileTable(people.map((p) => p.boardPercentage));
console.log(
  `${people.length} people, counted by ${identity === "browser" ? "browser + board %" : "client ID"}.`,
);

if (command === "baseline") {
  const newBaseline: Baseline = {
    label: `${from.slice(0, 4)} attempt 1`,
    identity,
    people: people.length,
    window: { from, to },
    metMarks: metTable,
    boardPercentage: boardTable,
  };
  fs.mkdirSync(path.dirname(BASELINE_FILE), { recursive: true });
  fs.writeFileSync(BASELINE_FILE, JSON.stringify(newBaseline, null, 2) + "\n");
  console.log(`Wrote ${path.relative(process.cwd(), BASELINE_FILE)}`);
  console.log(
    `MET median ${metTable[50]}, p25 ${metTable[25]}, p75 ${metTable[75]}`,
  );
  process.exit(0);
}

if (!baseline) throw new Error("unreachable: compare without a baseline");
const fmt = (v: number) => v.toFixed(1).padStart(6);
console.log(`\nMET marks vs ${baseline.label} (${baseline.people} people):`);
console.log("  percentile    now   then  shift");
for (const p of [10, 25, 50, 75, 90, 95, 99]) {
  const shift = metTable[p] - baseline.metMarks[p];
  console.log(
    `  p${String(p).padEnd(10)}${fmt(metTable[p])} ${fmt(baseline.metMarks[p])} ${shift >= 0 ? "+" : ""}${shift.toFixed(1)}`,
  );
}
// Diagnostic: how much the counting rule itself moves this year's numbers.
if (identity === "browser" && submissions.some((s) => s.clientId !== null)) {
  const exact = firstEntryPerPerson(
    submissions,
    parseIst(from),
    parseIst(to),
    "clientId",
  );
  const exactTable = percentileTable(exact.map((p) => p.metMarks));
  console.log(
    `\nCounted by client ID instead: ${exact.length} people, MET median ${exactTable[50]} (p25 ${exactTable[25]}, p75 ${exactTable[75]}).` +
      " The comparison above uses browser + board % to match the baseline.",
  );
}

const medianShift = metTable[50] - baseline.metMarks[50];
console.log(
  `\nPaper looks ${Math.abs(medianShift) < 3 ? "about as hard as" : medianShift < 0 ? "harder than" : "easier than"} last year (median ${medianShift >= 0 ? "+" : ""}${medianShift.toFixed(1)} marks).`,
);

const ks = ksDistance(boardTable, baseline.boardPercentage);
console.log(
  `Board % check: median ${boardTable[50]} vs ${baseline.boardPercentage[50]}, KS distance ${ks.toFixed(3)}.`,
);
if (ks > AUDIENCE_WARN_KS) {
  console.log(
    "WARNING: board % distribution differs from last year, so the site's audience changed. The MET shift may be part audience, not just difficulty.",
  );
}

const knots = buildEquating(metTable, baseline.metMarks);
console.log("\nMark mapping (this year → last-year equivalent):");
for (const marks of [60, 90, 120, 150, 180, 210]) {
  const knot = knots.reduce((best, k) =>
    Math.abs(k[0] - marks) < Math.abs(best[0] - marks) ? k : best,
  );
  console.log(`  ${knot[0]} → ${knot[1]}`);
}

if (write) {
  upsertLocalSecret("NEXT_PUBLIC_MET_MARK_EQUATING", serializeEquating(knots));
  console.log(
    "Set the GitHub Actions secret MET_MARK_EQUATING to the value in .env and redeploy.",
  );
} else {
  console.log("\nDry run. Re-run with --write to store the mapping.");
}
