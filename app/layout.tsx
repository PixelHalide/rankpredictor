import type { Metadata } from "next";
import { GoogleAnalytics } from "@next/third-parties/google";
import Script from "next/script";
import { GeistPixelSquare } from "geist/font/pixel";
import { GeistMono } from "geist/font/mono";
import { ThemeProvider } from "next-themes";
import NavBar from "@/components/Navbar";
import CookieConsent from "@/components/CookieConsent";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "RankPredictor - Exam Rank Predictors",
    template: "%s | RankPredictor",
  },
  description:
    "Eager to know where you stand in your 2026 exam rankings? Our advanced Rank Predictor allows you to effortlessly estimate your rank using your score. Discover which branches you qualify for, including sought-after fields like CSE, ECE, and many more. Get a head start on your future by understanding your potential academic opportunities today!",
  keywords: [
    "rank predictor",
    "MET 2027",
    "MIT GPA calculator",
    "exam rank",
    "engineering admission",
    "CSE",
    "ECE",
    "MIT",
    "MET",
  ],
  authors: [
    { name: "druwn", url: "https://github.com/druwn" },
    { name: "Pixel", url: "https://github.com/PixelHalide" },
  ],
  creator: "RankPredictor Team",
  publisher: "RankPredictor",
  metadataBase: new URL("https://rankpredictor.in"),
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: "/logo.png",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://rankpredictor.in",
    title: "2026 Exam Rank Predictors",
    description:
      "Eager to know where you stand in your 2026 exam rankings? Our advanced Rank Predictor allows you to effortlessly estimate your rank using your score. Discover which branches you qualify for, including sought-after fields like CSE, ECE, and many more. Get a head start on your future by understanding your potential academic opportunities today!",
    siteName: "RankPredictor",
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
    card: "summary_large_image",
    title: "2026 Exam Rank Predictors",
    description:
      "Eager to know where you stand in your 2026 exam rankings? Our advanced Rank Predictor allows you to effortlessly estimate your rank using your score. Discover which branches you qualify for, including sought-after fields like CSE, ECE, and many more. Get a head start on your future by understanding your potential academic opportunities today!",
    images: ["/home.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const adsenseClientId = process.env.NEXT_PUBLIC_GOOGLE_ADSENSE_CLIENT_ID;

  return (
    <html lang="en" suppressHydrationWarning style={{ colorScheme: "dark" }}>
      <head>
        <Script id="google-consent-default" strategy="beforeInteractive">
          {`window.dataLayer = window.dataLayer || [];
function gtag(){window.dataLayer.push(arguments);}
gtag('consent', 'default', {
  'analytics_storage': 'denied',
  'ad_storage': 'denied',
  'ad_user_data': 'denied',
  'ad_personalization': 'denied',
  'functionality_storage': 'granted',
  'personalization_storage': 'denied',
  'security_storage': 'granted'
});
gtag('set', 'ads_data_redaction', true);`}
        </Script>
      </head>
      <body
        className={`antialiased ${GeistPixelSquare.variable} ${GeistMono.variable} font-mono bg-slate-950/90 text-foreground`}
      >
        <ThemeProvider
          attribute="class"
          defaultTheme="dark"
          enableSystem={false}
        >
          <GoogleAnalytics gaId="G-NQYHBHJ3MX" />
          <NavBar />
          {children}
          <CookieConsent adsenseClientId={adsenseClientId} />
        </ThemeProvider>
      </body>
    </html>
  );
}
