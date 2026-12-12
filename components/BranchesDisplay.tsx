import { useState } from "react";

interface Branch {
  name: string;
  cutoff: number;
}

interface AttainableBranch {
  college: string;
  branches: Branch[];
}

interface BranchesDisplayProps {
  attainableBranches: AttainableBranch[];
}

const BranchesDisplay = ({ attainableBranches }: BranchesDisplayProps) => {
  const collegesWithBranches = attainableBranches.filter(
    (collegeData) => collegeData.branches.length > 0,
  );
  const [selectedCampus, setSelectedCampus] = useState<string>("");

  if (collegesWithBranches.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-card p-5 text-center text-sm text-muted-foreground">
        No branches matched this rank against 2026 Round 5 cutoffs.
      </div>
    );
  }

  const activeCampus = collegesWithBranches.some(
    (c) => c.college === selectedCampus,
  )
    ? selectedCampus
    : collegesWithBranches[0].college;

  const activeData =
    collegesWithBranches.find((c) => c.college === activeCampus) ??
    collegesWithBranches[0];

  return (
    <section aria-label="Attainable branches" className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          role="tablist"
          aria-label="Filter by campus"
          className="flex flex-wrap gap-1.5"
        >
          {collegesWithBranches.map((collegeData) => {
            const isSelected = collegeData.college === activeData.college;
            return (
              <button
                key={collegeData.college}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setSelectedCampus(collegeData.college)}
                className={`whitespace-nowrap rounded-md border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer ${
                  isSelected
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border bg-card text-muted-foreground hover:bg-accent hover:text-foreground"
                }`}
              >
                {collegeData.college} ({collegeData.branches.length})
              </button>
            );
          })}
        </div>

        <span className="font-mono text-xs text-muted-foreground">
          2026 R5 cutoffs
        </span>
      </div>

      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <div className="flex items-center justify-between border-b border-border bg-muted/40 px-4 py-2 font-mono text-xs text-muted-foreground">
          <span>Branch</span>
          <span>Cutoff</span>
        </div>
        <ul className="divide-y divide-border">
          {activeData.branches.map((branch) => (
            <li
              key={branch.name}
              className="flex items-center justify-between gap-4 px-4 py-2.5"
            >
              <span className="min-w-0 text-sm text-foreground">
                {branch.name}
              </span>
              <span className="shrink-0 font-mono text-xs tabular-nums text-muted-foreground">
                {branch.cutoff.toLocaleString()}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default BranchesDisplay;
