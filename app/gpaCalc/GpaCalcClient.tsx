"use client";

import { useEffect, useState } from "react";
import SemPicker from "@/components/gpaCalculator/SemPicker";
import CycleSelect from "@/components/gpaCalculator/CycleSelect";
import StreamSelect from "@/components/gpaCalculator/StreamSelect";
import CourseList from "@/components/gpaCalculator/CourseList";
import HonorsCheck from "@/components/gpaCalculator/HonorsCheck";
import MinorCheck from "@/components/gpaCalculator/MinorCheck";
import GpaTable from "@/components/gpaCalculator/GpaTable";
import GradingInfoDropdown from "@/components/gpaCalculator/GradingInfoDropdown";

const STORAGE_KEY = "rankpredictor:gpaCalc:v1";

interface StoredGpaState {
  semester: number | null;
  course: string | null;
  cycle: number | null;
  stream: string | null;
  honors: boolean;
  minors: boolean;
  gradesByGroup: Record<string, Record<string, string>>;
}

export default function GpaCalcClient() {
  const [semester, setSemester] = useState<number | null>(null);
  const [course, setCourse] = useState<string | null>(null);
  const [cycle, setCycle] = useState<number | null>(null);
  const [stream, setStream] = useState<string | null>(null);
  const [honors, setHonors] = useState<boolean>(false);
  const [minors, setMinors] = useState<boolean>(false);
  const [gradesByGroup, setGradesByGroup] = useState<
    Record<string, Record<string, string>>
  >({});
  const [infoOpen, setInfoOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<StoredGpaState>;
        if (
          typeof parsed.semester === "number" &&
          parsed.semester >= 1 &&
          parsed.semester <= 8
        ) {
          setSemester(parsed.semester);
        }
        if (typeof parsed.course === "string" || parsed.course === null) {
          setCourse(parsed.course ?? null);
        }
        if (parsed.cycle === 0 || parsed.cycle === 1 || parsed.cycle === null) {
          setCycle(parsed.cycle ?? null);
        }
        if (
          parsed.stream === "CS" ||
          parsed.stream === "NONCS" ||
          parsed.stream === null
        ) {
          setStream(parsed.stream ?? null);
        }
        if (typeof parsed.honors === "boolean") {
          setHonors(parsed.honors);
        }
        if (typeof parsed.minors === "boolean") {
          setMinors(parsed.minors);
        }
        if (
          parsed.gradesByGroup &&
          typeof parsed.gradesByGroup === "object" &&
          !Array.isArray(parsed.gradesByGroup)
        ) {
          setGradesByGroup(parsed.gradesByGroup);
        }
      }
    } catch {
      // Ignore malformed localStorage state
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: StoredGpaState = {
        semester,
        course,
        cycle,
        stream,
        honors,
        minors,
        gradesByGroup,
      };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage errors
    }
  }, [
    hydrated,
    semester,
    course,
    cycle,
    stream,
    honors,
    minors,
    gradesByGroup,
  ]);

  const isFirstYear = semester === 1 || semester === 2;
  const isReady =
    semester !== null &&
    (isFirstYear ? cycle !== null && stream !== null : course !== null);

  const subjectGroup = !isReady
    ? ""
    : isFirstYear
      ? `${semester}-${stream === "CS" ? "CS" : "NONCS"}-${cycle === 0 ? "PHY" : "CHM"}`
      : `${semester}-${course}`;

  const handleGradesChange = (nextGrades: Record<string, string>) => {
    if (!subjectGroup) return;
    setGradesByGroup((prev) => ({
      ...prev,
      [subjectGroup]: nextGrades,
    }));
  };

  return (
    <main className="mx-auto max-w-2xl px-4 py-8 sm:py-10">
      <div className="space-y-5">
        <header className="flex items-baseline justify-between gap-4">
          <h1 className="font-display text-3xl font-normal tracking-tight text-foreground">
            MIT GPA
          </h1>
          <button
            type="button"
            onClick={() => setInfoOpen((prev) => !prev)}
            aria-expanded={infoOpen}
            className="text-xs text-muted-foreground underline decoration-border underline-offset-4 transition-colors hover:text-foreground cursor-pointer"
          >
            {infoOpen ? "Hide grading info" : "Grading scale & formula"}
          </button>
        </header>

        {infoOpen && <GradingInfoDropdown />}

        <section
          aria-label="Semester and branch setup"
          className="space-y-3 rounded-lg border border-border bg-card p-3.5 sm:p-4"
        >
          <SemPicker
            isOpen={true}
            selectedSemester={semester}
            sendSemester={setSemester}
          />

          {semester !== null && isFirstYear && (
            <div className="grid grid-cols-1 gap-2 border-t border-border pt-3 sm:grid-cols-2">
              <CycleSelect
                isOpen={true}
                selectedCycle={cycle}
                sendCycle={setCycle}
              />
              <StreamSelect
                isOpen={true}
                selectedStream={stream}
                sendStream={setStream}
              />
            </div>
          )}

          {semester !== null && !isFirstYear && (
            <div className="flex flex-col gap-2.5 border-t border-border pt-3 sm:flex-row sm:items-center sm:justify-between">
              <CourseList
                isOpen={true}
                selectedCourse={course}
                sendCourse={setCourse}
              />
              <MinorCheck
                isOpen={semester === 7}
                minors={minors}
                onMinorsChange={setMinors}
              />
              <HonorsCheck
                isOpen={semester === 8}
                honors={honors}
                onHonorsChange={setHonors}
              />
            </div>
          )}
        </section>

        {!isReady ? (
          <p className="py-10 text-center text-sm text-muted-foreground">
            {semester === null
              ? "Choose a semester and branch above."
              : isFirstYear
                ? "Select your cycle and stream above."
                : "Select your branch above."}
          </p>
        ) : (
          <GpaTable
            isOpen={true}
            honors={honors}
            minors={minors}
            subjectGroup={subjectGroup}
            selectedGrades={gradesByGroup[subjectGroup] ?? {}}
            onGradesChange={handleGradesChange}
          />
        )}
      </div>
    </main>
  );
}
