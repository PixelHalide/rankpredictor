interface SemSelector {
  isOpen: boolean;
  sendSemester: (sem: number) => void;
  selectedSemester?: number | null;
}

const ROMAN = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];

const SemPicker = ({ isOpen, sendSemester, selectedSemester }: SemSelector) => {
  if (!isOpen) return null;

  return (
    <div id="semester" className="flex items-center gap-2.5">
      <span className="shrink-0 font-mono text-xs text-muted-foreground">
        Sem
      </span>
      <div className="grid flex-1 grid-cols-8 gap-1">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((sem, i) => {
          const active = selectedSemester === sem;
          return (
            <button
              key={sem}
              type="button"
              onClick={() => sendSemester(sem)}
              aria-pressed={active}
              aria-label={`Semester ${ROMAN[i]}`}
              className={`h-8 rounded-md border font-mono text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background text-foreground hover:bg-accent"
              }`}
            >
              {sem}
            </button>
          );
        })}
      </div>
    </div>
  );
};

export default SemPicker;
