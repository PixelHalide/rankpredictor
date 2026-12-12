interface HonorsCheckBoxProps {
  isOpen: boolean;
  honors: boolean;
  onHonorsChange: (checked: boolean) => void;
}

const HonorsCheck = ({
  isOpen,
  honors,
  onHonorsChange,
}: HonorsCheckBoxProps) => {
  if (!isOpen) return null;

  return (
    <label
      htmlFor="honors-checkbox"
      className="inline-flex shrink-0 items-center gap-2 text-xs font-medium text-foreground cursor-pointer select-none"
    >
      <input
        id="honors-checkbox"
        type="checkbox"
        checked={honors}
        onChange={(e) => onHonorsChange(e.target.checked)}
        className="size-4 rounded border-input accent-primary cursor-pointer"
      />
      <span>Honors</span>
    </label>
  );
};

export default HonorsCheck;
