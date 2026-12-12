"use client";

const GRADE_SCALE = [
  { grade: "A+", points: 10 },
  { grade: "A", points: 9 },
  { grade: "B", points: 8 },
  { grade: "C", points: 7 },
  { grade: "D", points: 6 },
  { grade: "E", points: 5 },
  { grade: "F", points: 0 },
];

const CUTOFF_ROWS = [
  { label: "High avg", values: ["90", "82", "74", "66", "58", "50"] },
  { label: "Low avg", values: ["75", "67", "59", "51", "43", "35"] },
  { label: "Labs", values: ["90", "80", "70", "60", "50", "40"] },
];

const GradingInfoDropdown = () => {
  return (
    <section
      aria-label="Grading scale and formula"
      className="space-y-4 rounded-lg border border-border bg-card p-4 text-xs text-muted-foreground sm:p-5"
    >
      <div className="grid grid-cols-7 divide-x divide-border overflow-hidden rounded-md border border-border bg-background text-center font-mono">
        {GRADE_SCALE.map((item) => (
          <div key={item.grade} className="px-1 py-2">
            <p className="font-semibold text-foreground">{item.grade}</p>
            <p className="mt-0.5 tabular-nums">{item.points}</p>
          </div>
        ))}
      </div>

      <p className="font-mono text-foreground">
        GPA = Σ(Grade Points × Credits) / Σ(Credits)
      </p>

      <div className="overflow-x-auto rounded-md border border-border">
        <table className="w-full border-collapse text-left font-mono">
          <thead>
            <tr className="border-b border-border bg-muted/40 text-foreground">
              <th className="px-3 py-1.5 font-medium">Cutoffs</th>
              <th className="px-2 py-1.5 font-medium">A+</th>
              <th className="px-2 py-1.5 font-medium">A</th>
              <th className="px-2 py-1.5 font-medium">B</th>
              <th className="px-2 py-1.5 font-medium">C</th>
              <th className="px-2 py-1.5 font-medium">D</th>
              <th className="px-2 py-1.5 font-medium">E</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border tabular-nums">
            {CUTOFF_ROWS.map((row) => (
              <tr key={row.label}>
                <td className="px-3 py-1.5 font-sans text-foreground">
                  {row.label}
                </td>
                {row.values.map((val, i) => (
                  <td key={i} className="px-2 py-1.5">
                    {val}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="leading-relaxed">
        Breakdown: 50 end-sem · 30 mid-sem · 20 internals.{" "}
        <a
          href="https://www.desmos.com/calculator/g6mijvx4ct"
          target="_blank"
          rel="noopener noreferrer"
          className="text-foreground underline decoration-border underline-offset-2 hover:text-primary"
        >
          Desmos cutoff calculator
        </a>{" "}
        (u/Super382946).
      </p>
    </section>
  );
};

export default GradingInfoDropdown;
