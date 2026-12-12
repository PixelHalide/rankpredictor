"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { TrackedExternalLink } from "@/components/TrackedExternalLink";

const PRIMARY_LINKS = [
  { href: "/met2027", label: "MET 2027", mobileLabel: "MET 2027" },
  { href: "/gpaCalc", label: "GPA", mobileLabel: "GPA" },
];

const EXTRA_LINKS = [
  {
    href: "https://www.jeepredictor.in/",
    label: "JEE 2026",
    trackingUrl: "/api/out/jee",
  },
  {
    href: "https://cd.coolstuff.work",
    label: "MIT Directory",
  },
  {
    href: "https://manipal-guessr.vercel.app/",
    label: "ManipalGuessr",
  },
];

export default function NavBar() {
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-3xl items-center justify-between gap-3 px-4 sm:px-6">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/40"
        >
          <Image
            src="/logo_black.png"
            alt="RankPredictor logo"
            width={24}
            height={24}
            className="size-6 object-contain dark:hidden"
          />
          <Image
            src="/logo.png"
            alt="RankPredictor logo"
            width={24}
            height={24}
            className="hidden size-6 object-contain dark:block"
          />
          <span className="font-display text-xl font-medium tracking-tight text-foreground">
            RankPredictor
          </span>
        </Link>

        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-1 md:flex"
        >
          {PRIMARY_LINKS.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={false}
                className={`rounded-md px-3 py-1.5 text-sm transition-colors ${
                  active
                    ? "bg-accent font-medium text-foreground"
                    : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
                }`}
              >
                {item.label}
              </Link>
            );
          })}

          <span className="mx-1 h-4 w-px bg-border" aria-hidden="true" />

          <TrackedExternalLink
            href="https://www.jeepredictor.in/"
            trackingUrl="/api/out/jee"
            className="inline-flex items-center gap-1 rounded-md px-2.5 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground"
          >
            JEE 2026
            <ArrowUpRight className="size-3 opacity-60" aria-hidden="true" />
          </TrackedExternalLink>
        </nav>

        <div className="flex shrink-0 items-center gap-2">
          <ThemeToggle />
          <div
            title="PRISM"
            className="flex size-7 items-center justify-center overflow-hidden rounded border border-border bg-black"
          >
            <Image
              src="/PRISM.jpg"
              alt="PRISM"
              width={24}
              height={24}
              className="size-6 object-contain"
            />
          </div>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-label="Toggle external links menu"
            className="inline-flex size-8 items-center justify-center rounded-md border border-border bg-card text-muted-foreground transition-colors hover:bg-accent hover:text-foreground md:hidden cursor-pointer"
          >
            {mobileMenuOpen ? (
              <X className="size-4" aria-hidden="true" />
            ) : (
              <Menu className="size-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <div className="grid h-9 grid-cols-2 divide-x divide-border border-t border-border md:hidden">
        {PRIMARY_LINKS.map((item) => {
          const active =
            pathname === item.href || pathname.startsWith(`${item.href}/`);
          return (
            <Link
              key={item.href}
              href={item.href}
              prefetch={false}
              className={`flex items-center justify-center text-xs transition-colors ${
                active
                  ? "bg-accent/70 font-semibold text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {item.mobileLabel}
            </Link>
          );
        })}
      </div>

      {mobileMenuOpen && (
        <div className="border-t border-border bg-card px-4 py-2.5 md:hidden">
          <div className="flex flex-col gap-1">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className={`rounded-md px-2.5 py-2 text-sm ${
                pathname === "/"
                  ? "bg-accent font-medium text-foreground"
                  : "text-muted-foreground hover:bg-accent/60 hover:text-foreground"
              }`}
            >
              Home
            </Link>
            {EXTRA_LINKS.map((item) => (
              <TrackedExternalLink
                key={item.href}
                href={item.href}
                trackingUrl={item.trackingUrl}
                className="flex items-center justify-between rounded-md px-2.5 py-2 text-sm text-muted-foreground hover:bg-accent/60 hover:text-foreground"
              >
                <span>{item.label}</span>
                <ArrowUpRight
                  className="size-3.5 opacity-60"
                  aria-hidden="true"
                />
              </TrackedExternalLink>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
