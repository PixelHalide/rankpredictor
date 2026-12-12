import { after, NextResponse } from "next/server";
import { recordSubmission } from "@/lib/submissions";
import { predictMET } from "@/utils/metModel";
import { parsePredictionQuery } from "@/utils/metRequest";

// Stores one press of "Predict" on the MET 2027 page. The browser computes its
// own prediction; this recomputes band score and rank so stored values never
// come from the client. Body: {met, boards, clientId}.
export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Body must be JSON." }, { status: 400 });
  }
  if (typeof body !== "object" || body === null) {
    return NextResponse.json(
      { error: "Body must be a JSON object." },
      { status: 400 },
    );
  }

  const field = (name: string): string => {
    const value: unknown = Reflect.get(body, name);
    return value === undefined || value === null ? "" : String(value);
  };
  const query = parsePredictionQuery(
    new URLSearchParams({ met: field("met"), boards: field("boards") }),
  );
  if (!query.ok) {
    return NextResponse.json({ error: query.message }, { status: 400 });
  }

  let prediction;
  try {
    prediction = predictMET(query.boardPercentage, query.metMarks);
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Invalid input." },
      { status: 400 },
    );
  }

  const clientId = field("clientId") || null;
  // Store after responding so a slow or missing database never delays anything.
  after(() =>
    recordSubmission({
      predictor: "met2027",
      boardPercentage: query.boardPercentage,
      metMarks: query.metMarks,
      bandScore: prediction.avgScore,
      predictedRank: prediction.predictedRank,
      clientId,
      // Set by Cloudflare's edge to the visitor's address; absent in local dev.
      ip: request.headers.get("cf-connecting-ip"),
      userAgent: request.headers.get("user-agent"),
    }).catch((error: unknown) =>
      console.error("Failed to store submission:", error),
    ),
  );
  return new NextResponse(null, { status: 204 });
}
