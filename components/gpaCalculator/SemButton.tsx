import { ChevronDown } from "lucide-react";

interface SemButtonProps {
  isOpen: boolean;
  selectedSemester?: number | null;
  onClick?: () => void;
}

const SemButton = ({ isOpen, selectedSemester, onClick }: SemButtonProps) => {
  return (
    <button
      type="button"
      className="flex w-full items-center justify-between rounded-md border border-border bg-card px-4 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-accent cursor-pointer"
      onClick={onClick}
    >
      <span>
        {selectedSemester ? `Semester ${selectedSemester}` : "Select Semester"}
      </span>
      <ChevronDown
        className={`size-4 text-muted-foreground transition-transform duration-200 ${
          isOpen ? "rotate-180" : "rotate-0"
        }`}
        aria-hidden="true"
      />
    </button>
  );
};

export default SemButton;
