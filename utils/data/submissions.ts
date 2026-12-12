import * as fs from "fs";
import * as zlib from "zlib";
import { deserialize } from "bson";

// Loads site submissions from either export format we have:
//  - CSV with boardPercentage,metMarks,timestamp,ip,userAgent[,clientId] columns
//  - a mongodump --archive file (optionally .gz) of the submissions collection

export interface Submission {
  boardPercentage: number;
  metMarks: number;
  timestamp: Date;
  userAgent: string;
  clientId: string | null;
}

export function loadSubmissions(file: string): Submission[] {
  if (file.endsWith(".csv")) return loadCsv(file);
  if (file.includes(".archive")) return loadMongoArchive(file);
  throw new Error(
    `Unsupported export format: ${file} (expected .csv or .archive[.gz])`,
  );
}

function loadCsv(file: string): Submission[] {
  const lines = fs.readFileSync(file, "utf-8").split(/\r?\n/);
  const header = splitCsvLine(lines[0]);
  const col = (name: string) => header.indexOf(name);
  const [board, met, time, ua, client] = [
    col("boardPercentage"),
    col("metMarks"),
    col("timestamp"),
    col("userAgent"),
    col("clientId"),
  ];
  if (board < 0 || met < 0 || time < 0 || ua < 0) {
    throw new Error(`${file} is missing required columns`);
  }

  return lines
    .slice(1)
    .filter(Boolean)
    .map((line) => {
      const f = splitCsvLine(line);
      return toSubmission({
        boardPercentage: f[board],
        metMarks: f[met],
        timestamp: f[time].replace(" ", "T"),
        userAgent: f[ua],
        clientId: client >= 0 ? f[client] : undefined,
      });
    });
}

function splitCsvLine(line: string): string[] {
  const fields: string[] = [];
  let current = "";
  let quoted = false;
  for (const ch of line) {
    if (ch === '"') quoted = !quoted;
    else if (ch === "," && !quoted) {
      fields.push(current);
      current = "";
    } else current += ch;
  }
  fields.push(current);
  return fields;
}

// mongodump archive: magic number, then BSON documents (header, collection
// metadata, namespace headers, data) separated by 0xFFFFFFFF terminators.
function loadMongoArchive(file: string): Submission[] {
  let buf = fs.readFileSync(file);
  if (file.endsWith(".gz")) buf = zlib.gunzipSync(buf);
  if (buf.readUInt32LE(0) !== 0x8199e26d) {
    throw new Error(`${file} is not a mongodump archive`);
  }

  const out: Submission[] = [];
  let offset = 4;
  while (offset + 4 <= buf.length) {
    const length = buf.readInt32LE(offset);
    if (length === -1) {
      offset += 4;
      continue;
    }
    const doc = deserialize(buf.subarray(offset, offset + length));
    offset += length;
    if ("boardPercentage" in doc && "metMarks" in doc)
      out.push(toSubmission(doc));
  }
  return out;
}

function toSubmission(doc: Record<string, unknown>): Submission {
  const timestamp = new Date(String(doc.timestamp));
  if (Number.isNaN(+timestamp)) {
    throw new Error(
      `Submission with invalid timestamp: ${String(doc.timestamp)}`,
    );
  }
  return {
    boardPercentage: Number(doc.boardPercentage),
    metMarks: Number(doc.metMarks),
    timestamp,
    userAgent: String(doc.userAgent ?? ""),
    clientId:
      typeof doc.clientId === "string" && doc.clientId !== ""
        ? doc.clientId
        : null,
  };
}

/** Parses "2027-04-15T15:00" as India time (IST, UTC+5:30). */
export function parseIst(value: string): Date {
  const date = new Date(`${value}${value.length <= 16 ? ":00" : ""}+05:30`);
  if (Number.isNaN(+date)) throw new Error(`Invalid IST time "${value}"`);
  return date;
}

/**
 * How a "person" is recognised. "browser" (user agent + board %, since board %
 * stays fixed while people try different MET marks) works on every year's data
 * but merges different people who share a common browser and round board %.
 * "clientId" uses the random per-browser ID logged from 2027 and is exact, but
 * only exists for newer data. Two years must use the same rule to be compared.
 */
export type PersonIdentity = "browser" | "clientId";

/**
 * Valid submissions in [from, to), keeping each person's first entry. People
 * try "what if" marks after their real ones, so the first entry is the real one.
 * With "clientId", rows without an ID fall back to the browser rule.
 */
export function firstEntryPerPerson(
  submissions: readonly Submission[],
  from: Date,
  to: Date,
  identity: PersonIdentity,
): Submission[] {
  const people = new Map<string, Submission>();
  const inWindow = submissions
    .filter(
      (s) =>
        s.timestamp >= from &&
        s.timestamp < to &&
        s.boardPercentage >= 50 &&
        s.boardPercentage <= 100 &&
        Number.isInteger(s.metMarks) &&
        s.metMarks >= 0 &&
        s.metMarks <= 240,
    )
    .sort((a, b) => +a.timestamp - +b.timestamp);
  for (const s of inWindow) {
    const key =
      identity === "clientId" && s.clientId !== null
        ? s.clientId
        : `${s.userAgent}|${s.boardPercentage}`;
    if (!people.has(key)) people.set(key, s);
  }
  return [...people.values()];
}
