-- RankPredictor submissions (PostgreSQL 14+).
-- Apply to an empty database: psql "$DATABASE_URL" -f db/schema.sql

-- One row per predictor page, e.g. 'met2027'. Next year's predictor is a new row.
CREATE TABLE predictors (
  id smallint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  slug text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);

-- Browser user-agent strings repeat across most rows, so they are stored once.
CREATE TABLE user_agents (
  id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  value text NOT NULL UNIQUE
);

-- One row per press of "Predict". board/MET are what the person entered;
-- band_score and predicted_rank are computed by the server, never by the browser.
CREATE TABLE submissions (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  predictor_id smallint NOT NULL REFERENCES predictors (id),
  created_at timestamptz NOT NULL DEFAULT now(),
  -- Random per-browser ID from localStorage; NULL if storage was blocked.
  client_id uuid,
  -- Visitor IP from Cloudflare's CF-Connecting-IP header; NULL outside Cloudflare.
  ip inet,
  user_agent_id integer REFERENCES user_agents (id),
  board_percentage numeric(5, 2) NOT NULL CHECK (board_percentage BETWEEN 0 AND 100),
  met_marks smallint NOT NULL CHECK (met_marks BETWEEN 0 AND 240),
  band_score numeric(6, 3) NOT NULL,
  predicted_rank integer NOT NULL CHECK (predicted_rank > 0)
);
-- Repeats are deliberately kept (the browser only skips repeats within 30
-- minutes): results-day analysis needs each person's entries over time and
-- dedupes to their first entry inside the results window itself.

CREATE INDEX submissions_predictor_created_at_idx
  ON submissions (predictor_id, created_at);
CREATE INDEX submissions_client_id_idx
  ON submissions (client_id) WHERE client_id IS NOT NULL;

-- Flat view in the column layout utils/data/difficulty.ts reads. Export with:
-- \copy (SELECT * FROM submission_export WHERE predictor = 'met2027') TO 'met2027.csv' CSV HEADER
CREATE VIEW submission_export AS
SELECT
  p.slug AS predictor,
  s.board_percentage AS "boardPercentage",
  s.met_marks AS "metMarks",
  s.created_at AS "timestamp",
  host(s.ip) AS ip,
  ua.value AS "userAgent",
  s.client_id AS "clientId",
  s.band_score AS "bandScore",
  s.predicted_rank AS "predictedRank"
FROM submissions s
JOIN predictors p ON p.id = s.predictor_id
LEFT JOIN user_agents ua ON ua.id = s.user_agent_id;

INSERT INTO predictors (slug) VALUES ('met2027');
