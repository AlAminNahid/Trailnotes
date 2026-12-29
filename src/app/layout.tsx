import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { AppShell } from "@/components/layout/app-shell";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { roadmaps } from "@/data";
import { noteKeys } from "@/lib/content";
import { summarise } from "@/lib/roadmap";
import { buildSearchIndex } from "@/lib/search";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Trailnotes · Know exactly what to study next",
    template: "%s · Trailnotes",
  },
  description:
    "A developer roadmap with easy, beginner-friendly notes: every topic in the right order, explained in plain language with examples, plus LeetCode problems for practice.",
  applicationName: "Trailnotes",
  openGraph: {
    title: "Trailnotes",
    description: "Know exactly what to study next.",
    siteName: "Trailnotes",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#f6f6f7" },
    { media: "(prefers-color-scheme: dark)", color: "#1c1c1f" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <AppShell
            summaries={roadmaps.map(summarise)}
            searchIndex={buildSearchIndex(roadmaps, noteKeys)}
          >
            {children}
          </AppShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
