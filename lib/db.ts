import postgres from "postgres";
import { getCloudflareContext } from "@opennextjs/cloudflare";

// Server-only Postgres access. In production, prefer a Cloudflare Hyperdrive
// binding named HYPERDRIVE (pooled, close to the database); otherwise use
// DATABASE_URL directly. Returns null when neither is configured, so callers
// can run without a database (e.g. before the instance exists).
function connectionString(): string | null {
  try {
    const { env } = getCloudflareContext();
    if ("HYPERDRIVE" in env) {
      const binding: unknown = env.HYPERDRIVE;
      if (
        typeof binding === "object" &&
        binding !== null &&
        "connectionString" in binding &&
        typeof binding.connectionString === "string"
      ) {
        return binding.connectionString;
      }
    }
  } catch {
    // Not running inside a Cloudflare context (e.g. scripts); use DATABASE_URL.
  }
  return process.env.DATABASE_URL ?? null;
}

/** A per-request client (Workers cannot share sockets across requests). */
export function openDb(): postgres.Sql | null {
  const url = connectionString();
  if (!url) return null;
  return postgres(url, { max: 1, fetch_types: false, prepare: false });
}
