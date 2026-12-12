interface MinorCheckBoxProps {
  isOpen: boolean;
  minors: boolean;
  onMinorsChange: (checked: boolean) => void;
}

const MinorCheck = ({ isOpen, minors, onMinorsChange }: MinorCheckBoxProps) => {
  if (!isOpen) return null;

  return (
    <label
      htmlFor="minors-checkbox"
      className="inline-flex shrink-0 items-center gap-2 text-xs font-medium text-foreground cursor-pointer select-none"
    >
      <input
        id="minors-checkbox"
        type="checkbox"
        checked={minors}
        onChange={(e) => onMinorsChange(e.target.checked)}
        className="size-4 rounded border-input accent-primary cursor-pointer"
      />
      <span>Minor (Mini Project)</span>
    </label>
  );
};

export default MinorCheck;
