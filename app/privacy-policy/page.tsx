import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "Privacy Policy for RankPredictor, including how we handle cookies, analytics, and advertising data.",
  alternates: {
    canonical: "/privacy-policy",
  },
};

function Section({
  title,
  children,
}: Readonly<{
  title: string;
  children: React.ReactNode;
}>) {
  return (
    <section className="space-y-3 border-b border-border pb-6 last:border-b-0">
      <h2 className="font-display text-xl font-medium text-foreground">
        {title}
      </h2>
      <div className="space-y-2.5 text-sm leading-relaxed text-muted-foreground">
        {children}
      </div>
    </section>
  );
}

export default function PrivacyPolicyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12">
      <header className="border-b border-border pb-6">
        <p className="font-mono text-xs uppercase tracking-wider text-muted-foreground">
          RankPredictor
        </p>
        <h1 className="mt-2 font-display text-3xl font-normal tracking-tight text-foreground sm:text-4xl">
          Privacy Policy
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          This page explains what data RankPredictor uses, why cookies are
          involved, and how you can control optional tracking.
        </p>
      </header>

      <div className="mt-8 space-y-6">
        <Section title="Overview">
          <p>
            RankPredictor provides exam rank calculators and related tools. The
            site uses essential functionality plus optional analytics and
            advertising services.
          </p>
          <p>
            For optional cookies and similar storage, you can choose whether to
            allow them through the consent prompt shown on first visit.
          </p>
        </Section>

        <Section title="Data We Collect">
          <p>
            We do not ask for account registration on the public pages.
            Depending on how you use the site, we may process:
          </p>
          <ul className="list-disc space-y-1.5 pl-5">
            <li>page views and basic usage metrics</li>
            <li>browser and device signals needed for site operation</li>
            <li>
              submitted inputs used by rank calculators, with your IP address
              and browser user agent
            </li>
            <li>consent preferences stored locally in your browser</li>
            <li>
              a random ID stored in your browser and sent with calculator
              inputs, so each visitor is counted once in aggregate statistics
            </li>
          </ul>
        </Section>

        <Section title="Cookies & Local Storage">
          <p>
            Essential storage is used to keep the site working and to remember
            your consent choice. Optional cookies may be used for analytics or
            advertising if you approve them.
          </p>
          <p>
            You can reject optional cookies and still use the core calculators.
          </p>
        </Section>

        <Section title="Analytics & Advertising">
          <p>
            RankPredictor uses Google Analytics and Google AdSense. When you
            accept optional cookies, these services may set cookies or use
            similar technologies to measure traffic and serve ads.
          </p>
          <p>
            If you reject optional cookies, we keep those categories disabled
            unless a legal or technical requirement applies.
          </p>
        </Section>

        <Section title="Third-Party Services">
          <p>
            Some pages load resources from Google and other external services.
            Their own privacy policies govern their processing. We recommend
            reviewing those policies if you want the details.
          </p>
        </Section>

        <Section title="Your Choices">
          <p>
            You can change your consent choice at any time using the Cookie
            Settings link in the footer. You can also clear browser data through
            your browser settings.
          </p>
        </Section>

        <Section title="Contact">
          <p>
            For privacy questions, contact the RankPredictor team through the
            contact details listed on the{" "}
            <Link
              href="/"
              className="font-medium text-foreground underline decoration-border underline-offset-2 hover:text-primary"
            >
              home page
            </Link>
            .
          </p>
        </Section>
      </div>
    </main>
  );
}
