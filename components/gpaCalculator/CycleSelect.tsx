interface CycleSelectProps {
  isOpen: boolean;
  sendCycle: (cycle: number) => void;
  selectedCycle?: number | null;
}

const CYCLES = [
  { label: "Physics", value: 0 },
  { label: "Chemistry", value: 1 },
];

const CycleSelect = ({
  isOpen,
  sendCycle,
  selectedCycle,
}: CycleSelectProps) => {
  if (!isOpen) return null;

  return (
    <div className="grid grid-cols-2 gap-1.5">
      {CYCLES.map(({ label, value }) => {
        const active = selectedCycle === value;
        return (
          <button
            key={value}
            type="button"
            onClick={() => sendCycle(value)}
            aria-pressed={active}
            className={`rounded-md border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
              active
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-background text-foreground hover:bg-accent"
            }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
};

export default CycleSelect;
