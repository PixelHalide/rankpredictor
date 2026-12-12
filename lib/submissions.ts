import { openDb } from "./db";

export interface SubmissionRecord {
  predictor: string;
  boardPercentage: number;
  metMarks: number;
  bandScore: number;
  predictedRank: number;
  clientId: string | null;
  ip: string | null;
  userAgent: string | null;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_USER_AGENT_LENGTH = 512;

let warnedUnconfigured = false;

/** Stores one prediction. Throws on database errors; no-ops (with one warning)
 * when no database is configured. */
export async function recordSubmission(
  record: SubmissionRecord,
): Promise<void> {
  const sql = openDb();
  if (!sql) {
    if (!warnedUnconfigured) {
      console.warn(
        "Submissions are not being stored: no DATABASE_URL or HYPERDRIVE binding.",
      );
      warnedUnconfigured = true;
    }
    return;
  }

  const clientId =
    record.clientId && UUID.test(record.clientId) ? record.clientId : null;
  const userAgent = record.userAgent?.slice(0, MAX_USER_AGENT_LENGTH) || null;

  try {
    await sql`
      WITH ua AS (
        INSERT INTO user_agents (value)
        SELECT ${userAgent}::text WHERE ${userAgent}::text IS NOT NULL
        ON CONFLICT (value) DO UPDATE SET value = EXCLUDED.value
        RETURNING id
      )
      INSERT INTO submissions (
        predictor_id, client_id, ip, user_agent_id,
        board_percentage, met_marks, band_score, predicted_rank
      )
      VALUES (
        (SELECT id FROM predictors WHERE slug = ${record.predictor}),
        ${clientId}::uuid,
        ${record.ip}::inet,
        (SELECT id FROM ua),
        ${record.boardPercentage},
        ${record.metMarks},
        ${record.bandScore},
        ${record.predictedRank}
      )
    `;
  } finally {
    await sql.end();
  }
}
