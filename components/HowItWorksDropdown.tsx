import { ChevronDown } from "lucide-react";
import BandScoreFormula from "./BandScoreFormula";

const BAND_CONVERSIONS = [
  { range: "95–100%", band: "10" },
  { range: "90–94.99%", band: "9" },
  { range: "85–89.99%", band: "8" },
  { range: "80–84.99%", band: "7" },
  { range: "75–79.99%", band: "6" },
  { range: "70–74.99%", band: "5" },
  { range: "65–69.99%", band: "4" },
  { range: "60–64.99%", band: "3" },
  { range: "55–59.99%", band: "2" },
  { range: "50–54.99%", band: "1" },
  { range: "<50%", band: "Ineligible" },
];

const HowItWorksDropdown = () => {
  return (
    <details className="group border-t border-border pt-5">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground">
        <span>Methodology &amp; API</span>
        <ChevronDown
          className="size-4 shrink-0 transition-transform duration-150 group-open:rotate-180"
          aria-hidden="true"
        />
      </summary>

      <div className="mt-5 space-y-5 text-xs leading-relaxed text-muted-foreground">
        <div className="space-y-2.5">
          <p>
            Board percentages map to bands (0–10) before combining equally with
            MET marks out of 240:
          </p>
          <div className="grid grid-cols-2 gap-1.5 font-mono sm:grid-cols-3">
            {BAND_CONVERSIONS.map((item) => (
              <div
                key={item.range}
                className="flex items-center justify-between gap-2 rounded border border-border bg-card px-2.5 py-1.5"
              >
                <span>{item.range}</span>
                <span className="font-medium text-foreground">{item.band}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto rounded-md border border-border bg-card p-3 text-center text-foreground">
          <BandScoreFormula />
        </div>

        <p>
          Ranks are fitted via{" "}
          <a
            href="https://www.youtube.com/watch?v=MnEa_xHm1j8"
            className="text-foreground underline decoration-border underline-offset-2 hover:text-primary"
            target="_blank"
            rel="noopener noreferrer"
          >
            polynomial regression
          </a>{" "}
          over polled, cleaned 2026 student data (typical 2026 error was about
          9%). Actual 2027 outcomes depend on paper difficulty, normalization,
          and counseling changes.
        </p>

        <p>
          Plain-text API:{" "}
          {/* An API route returning text, not a page, so <Link> doesn't apply. */}
          {/* oxlint-disable-next-line nextjs/no-html-link-for-pages */}
          <a
            href="/api/met2027?met=120&boards=90"
            className="font-mono text-foreground underline decoration-border underline-offset-2 hover:text-primary"
          >
            /met2027?met=120&amp;boards=90
          </a>
          . Data cleaning &amp; predictor support by{" "}
          <a
            href="https://pranavu.dev/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-foreground underline decoration-border underline-offset-2 hover:text-primary"
          >
            Pranav U
          </a>
          .
        </p>
      </div>
    </details>
  );
};

export default HowItWorksDropdown;
