interface StreamSelectProps {
  isOpen: boolean;
  sendStream: (stream: string) => void;
  selectedStream?: string | null;
}

const STREAMS = [
  { label: "CS", value: "CS" },
  { label: "Non-CS", value: "NONCS" },
];

const StreamSelect = ({
  isOpen,
  sendStream,
  selectedStream,
}: StreamSelectProps) => {
  if (!isOpen) return null;

  return (
    <div className="grid grid-cols-2 gap-1.5">
      {STREAMS.map(({ label, value }) => {
        const active = selectedStream === value;
        return (
          <button
            key={value}
            type="button"
            onClick={() => sendStream(value)}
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

export default StreamSelect;
