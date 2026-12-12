"use client";

import { useEffect, useState } from "react";
import { RotateCcw } from "lucide-react";
import {
  convertBoardPercentageToBand,
  type PredictionResult,
} from "@/utils/metPrediction";
import { predictMET } from "@/utils/metModel";
import {
  claimSend,
  NO_STORE,
  releaseSend,
  type Store,
} from "@/utils/submissionThrottle";
import { Button } from "@/components/ui/button";
import BranchesDisplay from "@/components/BranchesDisplay";

const STORAGE_KEY = "rankpredictor:met2027:v1";
const EASTER_EGG_MESSAGE =
  "😭😭😭😭son😭😭😭😭😭😭😭😭😭😭I'm crine😭😭😭😭😭😭";

interface StoredMetInputs {
  boardPercentage: number | null;
  metMarks: number | null;
}

function isValidPredictionPair(
  boards: number | null,
  met: number | null,
): boards is number {
  return (
    boards !== null &&
    met !== null &&
    Number.isFinite(boards) &&
    Number.isFinite(met) &&
    boards >= 50 &&
    boards <= 100 &&
    met >= 0 &&
    met <= 240 &&
    !(met === 0 && boards === 50)
  );
}

const CLIENT_ID_KEY = "rankpredictor:clientId";

// Random per-browser ID sent with submissions so results-day statistics can
// count each person once. Not linked to any personal data.
function getClientId(): string | null {
  try {
    let id = window.localStorage.getItem(CLIENT_ID_KEY);
    if (!id) {
      id = crypto.randomUUID();
      window.localStorage.setItem(CLIENT_ID_KEY, id);
    }
    return id;
  } catch {
    return null;
  }
}

// Stores the submission server-side; never blocks or affects the prediction.
// The same board % + MET pair is sent at most once per 30 minutes per browser.
function recordSubmission(boards: number, met: number) {
  let store: Store = NO_STORE;
  try {
    store = window.localStorage;
  } catch {
    // Storage blocked: every press is sent; analysis dedupes per person anyway.
  }
  if (!claimSend(store, boards, met, Date.now())) return;
  fetch("/api/met2027/submissions", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ met, boards, clientId: getClientId() }),
    keepalive: true,
  })
    .then((response) => {
      if (!response.ok) releaseSend(store, boards, met, Date.now());
    })
    .catch(() => {
      // Logging is best-effort; the student already has their result.
      releaseSend(store, boards, met, Date.now());
    });
}

function formatRank(rank: number): string {
  if (rank < 100) return "<100";
  if (rank > 50000) return ">50,000";
  return rank.toLocaleString();
}

export default function Form() {
  const [boardPercentage, setBoardPercentage] = useState<number | null>(null);
  const [metMarks, setMetMarks] = useState<number | null>(null);
  const [prediction, setPrediction] = useState<PredictionResult | null>(null);
  const [hasPredicted, setHasPredicted] = useState(false);
  const [error, setError] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const updatePredictionState = (next: PredictionResult | null) => {
    setPrediction(next);
  };

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StoredMetInputs>;
        const boards =
          typeof parsed.boardPercentage === "number" &&
          Number.isFinite(parsed.boardPercentage)
            ? parsed.boardPercentage
            : null;
        const met =
          typeof parsed.metMarks === "number" &&
          Number.isFinite(parsed.metMarks)
            ? parsed.metMarks
            : null;

        setBoardPercentage(boards);
        setMetMarks(met);

        if (isValidPredictionPair(boards, met) && met !== null) {
          const restored = predictMET(boards, met);
          setPrediction(restored);
          setHasPredicted(true);
        }
      }
    } catch {
      // Ignore malformed localStorage state
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: StoredMetInputs = {
        boardPercentage,
        metMarks,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors
    }
  }, [hydrated, boardPercentage, metMarks]);

  const recomputeIfPredicted = (boards: number | null, met: number | null) => {
    if (!hasPredicted) {
      if (prediction) updatePredictionState(null);
      return;
    }

    if (isValidPredictionPair(boards, met) && met !== null) {
      try {
        updatePredictionState(predictMET(boards, met));
        setError("");
      } catch {
        updatePredictionState(null);
      }
    } else {
      updatePredictionState(null);
    }
  };

  const handleBoardChange = (value: number | null) => {
    setBoardPercentage(value);
    if (error) setError("");
    recomputeIfPredicted(value, metMarks);
  };

  const handleMetChange = (value: number | null) => {
    setMetMarks(value);
    if (error) setError("");
    recomputeIfPredicted(boardPercentage, value);
  };

  const handleClear = () => {
    setBoardPercentage(null);
    setMetMarks(null);
    setHasPredicted(false);
    setError("");
    updatePredictionState(null);
  };

  const handlePredict = (e?: React.FormEvent) => {
    e?.preventDefault();

    if (boardPercentage === null || metMarks === null) {
      setError("Enter both board percentage and MET marks.");
      return;
    }

    if (boardPercentage < 0 || boardPercentage > 100) {
      setError("Board percentage must be between 0 and 100.");
      return;
    }

    // technically people can score negative marks in MET so ...
    if (metMarks < 0 || metMarks > 240) {
      setError("MET marks must be between 0 and 240.");
      return;
    }

    if (metMarks === 0 && boardPercentage === 50) {
      setError(EASTER_EGG_MESSAGE);
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const result = predictMET(boardPercentage, metMarks);
      setHasPredicted(true);
      updatePredictionState(result);
      recordSubmission(boardPercentage, metMarks);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "An error occurred during prediction.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const boardBand =
    boardPercentage !== null &&
    Number.isFinite(boardPercentage) &&
    boardPercentage >= 0 &&
    boardPercentage <= 100
      ? convertBoardPercentageToBand(boardPercentage)
      : null;

  const metPercent =
    metMarks !== null &&
    Number.isFinite(metMarks) &&
    metMarks >= 0 &&
    metMarks <= 240
      ? `${Math.round((metMarks / 240) * 100)}%`
      : null;

  return (
    <div className="space-y-8">
      <form
        onSubmit={handlePredict}
        className="space-y-4 rounded-lg border border-border bg-card p-4 sm:p-5"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor="boardPercentage"
                className="text-xs font-medium text-foreground"
              >
                Board %
              </label>
              {boardBand !== null && (
                <span
                  className={`font-mono text-xs tabular-nums ${
                    boardBand === 0
                      ? "text-destructive"
                      : "text-muted-foreground"
                  }`}
                >
                  {boardBand === 0 ? "<50%" : `Band ${boardBand}`}
                </span>
              )}
            </div>
            <input
              type="number"
              id="boardPercentage"
              name="boardPercentage"
              autoComplete="off"
              inputMode="decimal"
              min={0}
              max={100}
              step="0.01"
              value={boardPercentage ?? ""}
              onChange={(e) => {
                const val = e.target.value;
                handleBoardChange(val === "" ? null : Number(val));
              }}
              placeholder="PCME %, e.g. 92"
              className="w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-base tabular-nums text-foreground placeholder:text-muted-foreground/60 transition-colors focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/25"
            />
          </div>

          <div className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-2">
              <label
                htmlFor="metMarks"
                className="text-xs font-medium text-foreground"
              >
                MET / 240
              </label>
              {metPercent !== null && (
                <span className="font-mono text-xs tabular-nums text-muted-foreground">
                  {metPercent}
                </span>
              )}
            </div>
            <input
              type="number"
              id="metMarks"
              name="metMarks"
              autoComplete="off"
              inputMode="numeric"
              min={0}
              max={240}
              value={metMarks ?? ""}
              onChange={(e) => {
                const val = e.target.value;
                handleMetChange(val === "" ? null : Number(val));
              }}
              placeholder="e.g. 156"
              className="w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-base tabular-nums text-foreground placeholder:text-muted-foreground/60 transition-colors focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/25"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="ml-auto flex items-center gap-2">
            {(boardPercentage !== null ||
              metMarks !== null ||
              prediction !== null) && (
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={handleClear}
                aria-label="Clear scores"
                title="Clear scores"
              >
                <RotateCcw className="size-3.5" aria-hidden="true" />
              </Button>
            )}
            <Button
              type="submit"
              size="default"
              disabled={
                isLoading || boardPercentage === null || metMarks === null
              }
            >
              {isLoading ? "Predicting..." : "Predict"}
            </Button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive"
          >
            {error}
          </div>
        )}
      </form>

      {prediction && (
        <div className="space-y-6">
          <section
            aria-label="Predicted rank summary"
            className="rounded-lg border border-border bg-card p-5 sm:p-6"
          >
            <p className="text-xs text-muted-foreground">Estimated rank</p>
            <p className="mt-1 font-display text-5xl font-normal tracking-tight tabular-nums text-foreground sm:text-6xl">
              {formatRank(prediction.predictedRank)}
            </p>
            <p className="mt-2.5 font-mono text-xs tabular-nums text-muted-foreground">
              {boardBand !== null ? `Band ${boardBand}` : "Band —"} · Score{" "}
              {prediction.avgScore.toFixed(1)}
            </p>
            <p className="mt-3 border-t border-border pt-3 text-xs text-muted-foreground">
              Estimate from polled 2026 ranks · branches vs 2026 Round 5
              cutoffs.
            </p>
          </section>

          <BranchesDisplay attainableBranches={prediction.attainableBranches} />
        </div>
      )}
    </div>
  );
}
