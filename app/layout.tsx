import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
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
  title: "Stock Screener",
  description: "Advanced stock screener",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <nav className="border-b border-zinc-200 bg-white px-4 py-2 dark:border-zinc-800 dark:bg-zinc-950 sm:px-8">
          <div className="mx-auto flex max-w-6xl gap-4 text-sm font-medium">
            <Link
              href="/"
              className="text-zinc-700 hover:text-black dark:text-zinc-300 dark:hover:text-zinc-50"
            >
              Screener
            </Link>
            <Link
              href="/progress"
              className="text-zinc-700 hover:text-black dark:text-zinc-300 dark:hover:text-zinc-50"
            >
              Progress
            </Link>
          </div>
        </nav>
        {children}
      </body>
    </html>
  );
}
