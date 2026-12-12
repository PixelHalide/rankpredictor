import { RotateCcw } from "lucide-react";
import { subjectData } from "@/utils/subjects";
import { calculateGpa, getVisibleCourses } from "@/utils/gpaCalculation";

interface GpaTableProps {
  isOpen: boolean;
  honors: boolean;
  minors: boolean;
  subjectGroup: string;
  selectedGrades: Record<string, string>;
  onGradesChange: (nextGrades: Record<string, string>) => void;
}

const GRADE_OPTIONS = [
  { label: "A+", value: "10" },
  { label: "A", value: "9" },
  { label: "B", value: "8" },
  { label: "C", value: "7" },
  { label: "D", value: "6" },
  { label: "E", value: "5" },
  { label: "F", value: "0" },
];

const GpaTable = ({
  isOpen,
  honors,
  minors,
  subjectGroup,
  selectedGrades,
  onGradesChange,
}: GpaTableProps) => {
  if (!isOpen) return null;

  const visibleCourses = getVisibleCourses(subjectData[subjectGroup] ?? {}, {
    honors,
    minors,
  });
  const gpa = calculateGpa(visibleCourses, selectedGrades);

  let totalVisibleCredits = 0;
  let gradedCredits = 0;
  let gradedCount = 0;

  for (const [name, credits] of visibleCourses) {
    totalVisibleCredits += credits;
    const grade = selectedGrades[name];
    if (grade !== undefined && grade !== "") {
      gradedCount += 1;
      gradedCredits += credits;
    }
  }

  const handleGradeClick = (subjectName: string, value: string) => {
    const current = selectedGrades[subjectName] ?? "";
    const nextValue = current === value ? "" : value;
    onGradesChange({
      ...selectedGrades,
      [subjectName]: nextValue,
    });
  };

  return (
    <div className="space-y-3">
      <div
        aria-label="Live GPA summary"
        className="sticky top-[100px] z-20 flex items-center justify-between gap-4 rounded-lg border border-border bg-card/95 px-4 py-3 backdrop-blur-sm md:top-16"
      >
        <div className="flex items-baseline gap-3">
          <span
            className={`font-display text-3xl font-normal tracking-tight tabular-nums sm:text-4xl ${
              gpa !== null ? "text-success" : "text-muted-foreground"
            }`}
          >
            {gpa !== null ? gpa.toFixed(2) : "—"}
          </span>
          <span className="font-mono text-xs tabular-nums text-muted-foreground">
            {gradedCredits}/{totalVisibleCredits} cr
          </span>
        </div>

        {gradedCount > 0 && (
          <button
            type="button"
            onClick={() => onGradesChange({})}
            className="inline-flex items-center gap-1.5 rounded px-2 py-1 text-xs text-muted-foreground transition-colors hover:bg-accent hover:text-foreground cursor-pointer"
          >
            <RotateCcw className="size-3" aria-hidden="true" />
            Reset
          </button>
        )}
      </div>

      <section
        aria-label="Course grade list"
        className="overflow-hidden rounded-lg border border-border bg-card"
      >
        <ul id="subject_table" className="divide-y divide-border">
          {visibleCourses.map(([subjectName, creditValue], idx) => {
            const currentGrade = selectedGrades[subjectName] ?? "";

            return (
              <li
                key={subjectName}
                className="flex flex-col gap-2 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
              >
                <div className="min-w-0">
                  <p className="text-sm leading-snug text-foreground">
                    {subjectName}
                  </p>
                  <p
                    id={`credits-${idx}`}
                    className="mt-0.5 font-mono text-xs tabular-nums text-muted-foreground"
                  >
                    {creditValue} cr
                  </p>
                </div>

                <div
                  role="group"
                  aria-label={`Grade for ${subjectName}`}
                  className="grid shrink-0 grid-cols-7 divide-x divide-border overflow-hidden rounded-md border border-border bg-background sm:inline-flex"
                >
                  {GRADE_OPTIONS.map((option) => {
                    const isSelected = currentGrade === option.value;
                    const isFail = option.value === "0";

                    return (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() =>
                          handleGradeClick(subjectName, option.value)
                        }
                        aria-pressed={isSelected}
                        aria-label={`${subjectName}: Grade ${option.label}`}
                        className={`flex h-9 items-center justify-center font-mono text-xs transition-colors sm:w-9 cursor-pointer ${
                          isSelected
                            ? isFail
                              ? "bg-destructive/15 font-semibold text-destructive"
                              : "bg-foreground font-semibold text-background"
                            : "text-muted-foreground hover:bg-accent hover:text-foreground"
                        }`}
                      >
                        {option.label}
                      </button>
                    );
                  })}
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
};

export default GpaTable;
