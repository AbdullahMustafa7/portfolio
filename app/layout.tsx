import type { Metadata } from "next";
import localFont from "next/font/local";
import "./globals.css";

const text = localFont({
  src: [
    { path: "./fonts/Inter-Regular.woff2", weight: "400" },
    { path: "./fonts/Inter-Medium.woff2", weight: "500" },
    { path: "./fonts/Inter-SemiBold.woff2", weight: "600" },
  ],
  variable: "--font-text",
  display: "swap",
});

const display = localFont({
  src: [
    { path: "./fonts/InterDisplay-SemiBold.woff2", weight: "600" },
    { path: "./fonts/InterDisplay-Bold.woff2", weight: "700" },
    { path: "./fonts/InterDisplay-ExtraBold.woff2", weight: "800" },
    { path: "./fonts/InterDisplay-Black.woff2", weight: "900" },
  ],
  variable: "--font-display",
  display: "swap",
});

const mono = localFont({
  src: [{ path: "./fonts/DejaVuSansMono.woff2", weight: "400" }],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Abdullah Mustafa — AI & security",
  description:
    "CS student at VIT Chennai building AI systems and the security tooling around them: WARDEN, VulnHound, PushReach, GraphRAG-Sports and more.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${text.variable} ${display.variable} ${mono.variable}`} suppressHydrationWarning>
      <head>
        {/* Pick the layout before first paint so the hero doesn't flash before animating in. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var s=matchMedia('(max-width: 900px)').matches||matchMedia('(prefers-reduced-motion: reduce)').matches;document.documentElement.classList.add(s?'static':'anim')}catch(e){}",
          }}
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
