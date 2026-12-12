// Matrix utility functions
function transpose(matrix: number[][]): number[][] {
  return matrix[0].map((_, i) => matrix.map((row) => row[i]));
}

function multiply(a: number[][], b: number[][]): number[][] {
  return a.map((row) =>
    b[0].map((_, i) => row.reduce((sum, val, j) => sum + val * b[j][i], 0)),
  );
}

function inverse(matrix: number[][]): number[][] {
  const n = matrix.length;
  const result = Array(n)
    .fill(0)
    .map(() => Array(n).fill(0));
  const temp = matrix.map((row) => [...row]);

  // Create identity matrix
  for (let i = 0; i < n; i++) {
    result[i][i] = 1;
  }

  // Gaussian elimination
  for (let i = 0; i < n; i++) {
    let maxRow = i;
    for (let k = i + 1; k < n; k++) {
      if (Math.abs(temp[k][i]) > Math.abs(temp[maxRow][i])) {
        maxRow = k;
      }
    }
    [temp[i], temp[maxRow]] = [temp[maxRow], temp[i]];
    [result[i], result[maxRow]] = [result[maxRow], result[i]];

    for (let k = i + 1; k < n; k++) {
      const factor = temp[k][i] / temp[i][i];
      for (let j = i; j < n; j++) {
        temp[k][j] -= factor * temp[i][j];
      }
      for (let j = 0; j < n; j++) {
        result[k][j] -= factor * result[i][j];
      }
    }
  }

  for (let i = n - 1; i >= 0; i--) {
    for (let k = i - 1; k >= 0; k--) {
      const factor = temp[k][i] / temp[i][i];
      for (let j = 0; j < n; j++) {
        result[k][j] -= factor * result[i][j];
      }
    }
    for (let j = 0; j < n; j++) {
      result[i][j] /= temp[i][i];
    }
  }

  return result;
}

// Least-squares fit of log(rank) against band score. Returns coefficients in
// ascending powers. Used only by utils/data/generateData.ts at build-prep time.
export function fitLogPolynomial(
  xData: number[],
  yData: number[],
  degree: number = 3,
): number[] {
  const logY = yData.map((y) => Math.log(y));

  // Generate polynomial features
  const X = xData.map((x) => {
    const row = [];
    for (let i = 0; i <= degree; i++) {
      row.push(Math.pow(x, i));
    }
    return row;
  });

  // Solve normal equation: (X^T * X)^(-1) * X^T * y
  const y = logY;
  const Xt = transpose(X);
  const XtX = multiply(Xt, X);
  const XtXInv = inverse(XtX);
  const XtY = multiply(
    Xt,
    y.map((yi) => [yi]),
  );
  return multiply(XtXInv, XtY).map((c) => c[0]);
}
