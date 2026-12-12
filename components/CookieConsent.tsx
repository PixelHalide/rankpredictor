"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Script from "next/script";
import { X } from "lucide-react";

import { Button } from "@/components/ui/button";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

const CONSENT_STORAGE_KEY = "rankpredictor-cookie-consent";
const CONSENT_COOKIE = "rankpredictor_cookie_consent";

type ConsentChoice = "accepted" | "rejected";

type CookieConsentProps = {
  adsenseClientId?: string;
};

function setCookie(name: string, value: string, maxAgeSeconds: number) {
  document.cookie = `${name}=${encodeURIComponent(value)}; Max-Age=${maxAgeSeconds}; Path=/; SameSite=Lax`;
}

function readStoredConsent(): ConsentChoice | null {
  if (typeof window === "undefined") return null;

  const stored =
    window.localStorage.getItem(CONSENT_STORAGE_KEY) ||
    document.cookie
      .split("; ")
      .find((cookie) => cookie.startsWith(`${CONSENT_COOKIE}=`))
      ?.split("=")[1];

  if (stored === "accepted" || stored === "rejected") {
    return stored;
  }

  return null;
}

function applyConsent(choice: ConsentChoice) {
  const granted = choice === "accepted";

  window.gtag?.("consent", "update", {
    ad_storage: granted ? "granted" : "denied",
    ad_user_data: granted ? "granted" : "denied",
    ad_personalization: granted ? "granted" : "denied",
    analytics_storage: granted ? "granted" : "denied",
  });

  window.gtag?.("set", "ads_data_redaction", !granted);
}

export default function CookieConsent({ adsenseClientId }: CookieConsentProps) {
  const [open, setOpen] = useState(false);
  const [choice, setChoice] = useState<ConsentChoice | null>(null);

  useEffect(() => {
    const stored = readStoredConsent();

    if (stored) {
      setChoice(stored);
      applyConsent(stored);
      return;
    }

    setOpen(true);
  }, []);

  const saveChoice = (nextChoice: ConsentChoice) => {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, nextChoice);
    setCookie(CONSENT_COOKIE, nextChoice, 60 * 60 * 24 * 365);
    setChoice(nextChoice);
    applyConsent(nextChoice);
    setOpen(false);
  };

  return (
    <>
      {open && (
        <aside
          aria-label="Cookie preferences"
          className="fixed inset-x-4 bottom-4 z-50 rounded-lg border border-border bg-card p-3.5 shadow-lg sm:left-auto sm:right-4 sm:max-w-xs"
        >
          <div className="flex items-start justify-between gap-2">
            <p className="text-xs leading-relaxed text-muted-foreground">
              Optional cookies support analytics and ads.{" "}
              <Link
                href="/privacy-policy"
                className="text-foreground underline underline-offset-2 hover:text-primary"
              >
                Privacy
              </Link>
            </p>
            {choice !== null && (
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close cookie preferences"
                className="rounded p-0.5 text-muted-foreground hover:bg-accent hover:text-foreground cursor-pointer"
              >
                <X className="size-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
          <div className="mt-2.5 flex items-center gap-2">
            <Button
              type="button"
              size="xs"
              onClick={() => saveChoice("accepted")}
            >
              Accept
            </Button>
            <Button
              type="button"
              size="xs"
              variant="outline"
              onClick={() => saveChoice("rejected")}
            >
              Reject
            </Button>
          </div>
        </aside>
      )}

      {choice === "accepted" && adsenseClientId ? (
        <Script
          id="google-adsense-consented"
          src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsenseClientId}`}
          strategy="afterInteractive"
          crossOrigin="anonymous"
        />
      ) : null}

      <footer className="mt-auto border-t border-border">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 px-4 py-5 text-xs text-muted-foreground sm:px-6">
          <p>
            <a
              href="https://github.com/PixelHalide"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground"
            >
              Pixel
            </a>{" "}
            &amp;{" "}
            <a
              href="https://github.com/druwn"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-foreground"
            >
              druwn
            </a>{" "}
            · AGPL-3.0
          </p>
          <div className="flex items-center gap-4">
            <Link href="/privacy-policy" className="hover:text-foreground">
              Privacy
            </Link>
            <button
              type="button"
              onClick={() => setOpen(true)}
              className="hover:text-foreground cursor-pointer"
            >
              Cookies
            </button>
          </div>
        </div>
      </footer>
    </>
  );
}
