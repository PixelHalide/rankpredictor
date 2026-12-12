interface CourseListProps {
  isOpen: boolean;
  sendCourse: (course: string) => void;
  selectedCourse?: string | null;
}

export const COURSES = [
  { label: "CSE", value: "CS" },
  { label: "AIML", value: "AIML" },
  { label: "CCE", value: "CCE" },
  { label: "IT", value: "IT" },
  { label: "DSE", value: "DSE" },
  { label: "MNC", value: "MNC" },
  { label: "CSFT", value: "CSFT" },
  { label: "ECE", value: "ECE" },
  { label: "VLSI", value: "VLSI" },
  { label: "ENI", value: "ENI" },
  { label: "EEE", value: "EEE" },
  { label: "CPS", value: "CPS" },
  { label: "BioMed", value: "BioMed" },
  { label: "MechX", value: "MechX" },
  { label: "Mech", value: "Mech" },
  { label: "Aero", value: "Aero" },
  { label: "Auto", value: "Auto" },
  { label: "Industrial", value: "Industrial" },
  { label: "Civil", value: "Civil" },
  { label: "BioTech", value: "BioTech" },
  { label: "Chem", value: "Chem" },
];

const CourseList = ({
  isOpen,
  sendCourse,
  selectedCourse,
}: CourseListProps) => {
  if (!isOpen) return null;

  return (
    <div className="flex flex-1 items-center gap-2.5">
      <label
        htmlFor="branch-select"
        className="shrink-0 font-mono text-xs text-muted-foreground"
      >
        Branch
      </label>
      <select
        id="branch-select"
        value={selectedCourse ?? ""}
        onChange={(e) => {
          if (e.target.value) sendCourse(e.target.value);
        }}
        className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm font-medium text-foreground transition-colors focus-visible:border-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/25 cursor-pointer sm:max-w-xs"
      >
        <option value="" disabled>
          Select branch...
        </option>
        {COURSES.map(({ label, value }) => (
          <option key={value} value={value}>
            {label}
          </option>
        ))}
      </select>
    </div>
  );
};

export default CourseList;
