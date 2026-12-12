import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, ArrowUpRight, ChevronDown } from "lucide-react";
import { TrackedExternalLink } from "@/components/TrackedExternalLink";

export const metadata: Metadata = {
  title: "RankPredictor - Exam Rank Predictors",
  description:
    "Eager to know where you stand in your 2026 exam rankings? Our advanced Rank Predictor allows you to effortlessly estimate your rank using your score. Discover which branches you qualify for, including sought-after fields like CSE, ECE, and many more. Get a head start on your future by understanding your potential academic opportunities today!",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "2026 Exam Rank Predictors",
    description:
      "Eager to know where you stand in your 2026 exam rankings? Our advanced Rank Predictor allows you to effortlessly estimate your rank using your score. Discover which branches you qualify for, including sought-after fields like CSE, ECE, and many more. Get a head start on your future by understanding your potential academic opportunities today!",
    url: "https://rankpredictor.in",
    images: [
      {
        url: "/home.png",
        width: 1424,
        height: 452,
        alt: "RankPredictor - Exam Rank Predictors",
      },
    ],
  },
  twitter: {
    title: "2026 Exam Rank Predictors",
    description:
      "Eager to know where you stand in your 2026 exam rankings? Our advanced Rank Predictor allows you to effortlessly estimate your rank using your score. Discover which branches you qualify for, including sought-after fields like CSE, ECE, and many more. Get a head start on your future by understanding your potential academic opportunities today!",
    images: ["/home.png"],
  },
};

export default function Home() {
  return (
    <main className="mx-auto max-w-2xl px-4 py-12 sm:py-16">
      <header>
        <h1 className="font-display text-3xl font-normal tracking-tight text-foreground">
          RankPredictor
        </h1>
        <p className="mt-1.5 text-sm text-muted-foreground">
          MET rank estimates and MIT GPA — no signups, no lead-gen.
        </p>
      </header>

      <section aria-label="Tools" className="mt-8 space-y-3">
        <Link
          href="/met2027"
          prefetch={false}
          className="group flex items-center justify-between gap-4 rounded-lg border border-border bg-card px-5 py-4 transition-colors hover:border-primary/60"
        >
          <div>
            <h2 className="font-display text-xl font-normal text-foreground">
              MET 2027 Rank Predictor
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Board % + MET score → rank &amp; 2026 cutoffs
            </p>
          </div>
          <ArrowRight
            className="size-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>

        <Link
          href="/gpaCalc"
          prefetch={false}
          className="group flex items-center justify-between gap-4 rounded-lg border border-border bg-card px-5 py-4 transition-colors hover:border-success/60"
        >
          <div>
            <h2 className="font-display text-xl font-normal text-foreground">
              MIT GPA Calculator
            </h2>
            <p className="mt-0.5 text-sm text-muted-foreground">
              Semester I–VIII credit-weighted GPA
            </p>
          </div>
          <ArrowRight
            className="size-4 shrink-0 text-success transition-transform group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </Link>
      </section>

      <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted-foreground">
        <span>More:</span>
        <TrackedExternalLink
          href="https://www.jeepredictor.in/"
          trackingUrl="/api/out/jee"
          className="inline-flex items-center gap-0.5 hover:text-foreground"
        >
          JEE 2026
          <ArrowUpRight className="size-3 opacity-60" aria-hidden="true" />
        </TrackedExternalLink>
        <TrackedExternalLink
          href="https://cd.coolstuff.work"
          className="inline-flex items-center gap-0.5 hover:text-foreground"
        >
          MIT Directory
          <ArrowUpRight className="size-3 opacity-60" aria-hidden="true" />
        </TrackedExternalLink>
        <TrackedExternalLink
          href="https://manipal-guessr.vercel.app/"
          className="inline-flex items-center gap-0.5 hover:text-foreground"
        >
          ManipalGuessr
          <ArrowUpRight className="size-3 opacity-60" aria-hidden="true" />
        </TrackedExternalLink>
      </div>

      <details className="group mt-12 border-t border-border pt-6">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground">
          <span>About, methodology &amp; credits</span>
          <ChevronDown
            className="size-4 transition-transform duration-150 group-open:rotate-180"
            aria-hidden="true"
          />
        </summary>

        <div className="mt-5 space-y-5 text-xs leading-relaxed text-muted-foreground">
          <p>
            Built out of frustration with rank predictors that ask for your
            phone number and name just to sell leads. RankPredictor estimates
            ranks using verified student-polled datasets and polynomial
            regression, with past releases for KCET 2024, MET 2024, MET 2025,
            and MET 2026.
          </p>

          <div className="space-y-1">
            <p>
              MET predictor data &amp; support:{" "}
              <a
                href="https://pranavu.dev/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground underline decoration-border underline-offset-2 hover:text-primary"
              >
                Pranav U
              </a>
            </p>
            <p>
              Design support:{" "}
              <a
                href="https://aadit.cc"
                target="_blank"
                rel="noopener noreferrer"
                className="text-foreground underline decoration-border underline-offset-2 hover:text-primary"
              >
                Sherlock (Aadit Agrawal)
              </a>
            </p>
            <p>
              Collaborations: JEE 2026 Rankpredictor by Trix · MIT Directory by
              Sherlock
            </p>
          </div>

          <p>
            Questions? DM{" "}
            <a
              href="https://discord.com/users/180399116327714816"
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground underline decoration-border underline-offset-2 hover:text-primary"
            >
              @pixelhalide
            </a>{" "}
            or join the{" "}
            <a
              href="https://discord.gg/2mYN8aDPur"
              target="_blank"
              rel="noopener noreferrer"
              className="text-foreground underline decoration-border underline-offset-2 hover:text-primary"
            >
              MIT Manipal &amp; MET Discord
            </a>
            . Open-source under AGPL-3.0.
          </p>
        </div>
      </details>
    </main>
  );
}
