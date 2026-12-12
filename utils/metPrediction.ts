// MET prediction utilities

export interface CutoffData {
  [college: string]: {
    [branch: string]: number;
  };
}

export interface PredictionResult {
  predictedRank: number;
  effectiveRank: number;
  avgScore: number;
  attainableBranches: {
    college: string;
    branches: { name: string; cutoff: number }[];
  }[];
}

// I get all my data from CollegePravesh / MAHE. Round 5 closing ranks, 2026 counselling.
export const MET_2026_CUTOFFS: CutoffData = {
  Manipal: {
    "Mathematics and Computing": 4255,
    "Computer Science and Engineering": 5044,
    "Computer Science and Financial Technology": 5173,
    "Electronics and Communication Engineering": 5299,
    "Electronics Engineering": 9387,
    "Electrical and Electronics Engineering": 11461,
    Mechatronics: 12185,
    "Aeronautical Engineering": 12947,
    "Mechanical Engineering": 14179,
    "Chemical Engineering": 16477,
    Biotechnology: 16962,
    "Computer Science and Engineering (Dual Degree with Monash University)": 17809,
    "Civil Engineering": 18993,
    "Computer Science and Engineering (Dual Degree with Australian National University)": 20179,
    "Electronics and Communication Engineering (Dual Degree with Australian National University)": 27578,
    "Mechatronics (Dual Degree with Deakin University)": 33992,
    "Aeronautical Engineering (Dual Degree with Australian National University)": 35876,
    "Electrical and Electronics Engineering (Dual Degree with Macquarie University)": 36298,
    "Mechanical Engineering (Dual Degree with Deakin University)": 37228,
    "Chemical Engineering (Dual Degree with Monash University)": 52690,
    "Civil Engineering (Dual Degree with Macquarie University)": 54762,
  },
  Bengaluru: {
    "Computer Science and Engineering": 12890,
    "Mathematics and Computing": 12955,
    "Computer Science and Financial Technology": 13049,
    "Electronics and Communication Engineering": 13156,
    "Robotics and Artificial Intelligence": 13721,
    "Electronics Engineering": 15181,
    "Computer Science and Engineering (Dual Degree with University of Auckland)": 31940,
  },
  Jaipur: {
    "Computer Science and Engineering": 38794,
    "Electronics Engineering (VLSI Design and Technology)": 41189,
    "Civil Engineering": 42768,
    "Robotics and Artificial Intelligence": 42875,
    "Chemical Engineering": 50876,
    "Computer Science and Biosciences": 50898,
    Biotechnology: 51660,
    "Electrical and Computer Engineering": 52837,
    Mechatronics: 53117,
    "Fashion Technology": 53534,
    "Computer Science and Engineering (Dual Degree with Deakin University)": 53703,
    "Electronics and Communication Engineering": 53825,
    "Mechanical Engineering": 55731,
    "Civil Engineering (Dual Degree with Deakin University)": 55741,
  },
  Sikkim: {
    "Electronics and Communication Engineering": 49991,
    "Electrical and Electronics Engineering": 52417,
    "Mechanical Engineering": 53972,
    "Electronics Engineering (VLSI Design and Technology)": 54531,
    "Civil Engineering": 55454,
    "Computer Science and Engineering": 55828,
  },
  Dubai: {
    "Computer Science and Engineering": 38267,
    "Robotics and Artificial Intelligence": 38932,
    "Electrical and Electronics Engineering": 39869,
    "Mechanical Engineering": 45087,
    "Civil Engineering": 53442,
    Mechatronics: 53171,
    "Computer Science and Financial Technology": 54043,
  },
};

export function convertBoardPercentageToBand(percentage: number): number {
  if (percentage >= 95) return 10;
  if (percentage >= 90) return 9;
  if (percentage >= 85) return 8;
  if (percentage >= 80) return 7;
  if (percentage >= 75) return 6;
  if (percentage >= 70) return 5;
  if (percentage >= 65) return 4;
  if (percentage >= 60) return 3;
  if (percentage >= 55) return 2;
  if (percentage >= 50) return 1;
  return 0;
}

// THIS WILL NEVER NOT BE FUNNY LMFAO, MY MAN BE DOING MANUAL MATRIX MANIPULATIONS TO REACH THIS
export function applyRankThreshold(predictedRank: number): number {
  if (predictedRank > 15000) return Math.round(predictedRank * 1.05);
  if (predictedRank > 10000) return Math.round(predictedRank * 1.04);
  if (predictedRank > 7500) return Math.round(predictedRank * 1.03);
  if (predictedRank > 5000) return Math.round(predictedRank * 1.02);
  if (predictedRank > 2500) return Math.round(predictedRank * 1.01);
  return predictedRank;
}

// The rank curve is injected (utils/metModel.ts holds the model); callers pass
// it in so this module stays safe to import from client components.
// rankingMetMarks is the difficulty-adjusted mark used to look up the rank on
// last year's curve; the displayed band score always uses the real marks.
export function predictMETRank(
  boardPercentage: number,
  metMarks: number,
  rankFromScore: (bandScore: number) => number,
  rankingMetMarks: number = metMarks,
): PredictionResult {
  const boardBand = convertBoardPercentageToBand(boardPercentage);

  if (boardBand === 0) {
    throw new Error(
      "Board percentage below 50. You are not qualified for MET.",
    );
  }
  const avgScore = ((metMarks / 240) * 100 + boardBand * 10) / 2;
  const rankingScore = ((rankingMetMarks / 240) * 100 + boardBand * 10) / 2;

  // Interpolate and apply threshold to predict rank
  let predictedRank = rankFromScore(rankingScore);
  let effectiveRank = applyRankThreshold(predictedRank);

  if (avgScore === 100) {
    predictedRank = 1;
    effectiveRank = 1;
  }

  // Calculate attainable branches
  const attainableBranches = Object.entries(MET_2026_CUTOFFS).map(
    ([college, branches]) => ({
      college,
      branches: Object.entries(branches)
        .filter(([, cutoff]) => effectiveRank <= cutoff)
        .map(([name, cutoff]) => ({ name, cutoff }))
        .sort((a, b) => a.cutoff - b.cutoff),
    }),
  );

  return {
    predictedRank,
    effectiveRank,
    avgScore,
    attainableBranches,
  };
}
