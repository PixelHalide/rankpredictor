import { NextResponse } from "next/server";
import { predictMET } from "@/utils/metModel";
import { parsePredictionQuery } from "@/utils/metRequest";

const AI_USAGE =
  "Use /met2027?met=MARKS&boards=PERCENTAGE where met is MET marks out of 240 and boards is board percentage.";

function textResponse(body: string, status = 200) {
  return new NextResponse(body, {
    status,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
    },
  });
}

export function GET(request: Request) {
  const query = parsePredictionQuery(new URL(request.url).searchParams);
  if (!query.ok) {
    return textResponse(
      `Invalid request: ${query.message}\n${AI_USAGE}\n`,
      400,
    );
  }
  const { metMarks, boardPercentage } = query;

  try {
    const prediction = predictMET(boardPercentage, metMarks);
    const predictedRank = prediction.predictedRank;
    const rankDisplay =
      predictedRank < 100
        ? "<100"
        : predictedRank > 50000
          ? ">50000"
          : String(predictedRank);

    const lines = [
      "MET 2027 Rank Prediction",
      `MET marks: ${metMarks}`,
      `Board percentage: ${boardPercentage}`,
      `Predicted rank: ${rankDisplay}`,
      "",
      "Available branches based on MET 2026 Round 5 cutoffs:",
    ];

    const collegesWithBranches = prediction.attainableBranches.filter(
      (college) => college.branches.length > 0,
    );

    if (collegesWithBranches.length === 0) {
      lines.push("No branches available at this predicted rank.");
    } else {
      for (const college of collegesWithBranches) {
        lines.push("", `${college.college}:`);
        for (const branch of college.branches) {
          lines.push(`- ${branch.name} (cutoff rank ${branch.cutoff})`);
        }
      }
    }

    lines.push(
      "",
      "Notes:",
      "- This is an estimate based on previous data and trends.",
      "- Fitted on polled MET 2026 ranks; cutoffs can shift year to year.",
    );

    return textResponse(`${lines.join("\n")}\n`);
  } catch (error) {
    return textResponse(
      `${error instanceof Error ? error.message : "Prediction failed."}\n`,
      400,
    );
  }
}
