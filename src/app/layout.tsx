import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";

import "./globals.css";

import { getViewer } from "@/server/viewer-next";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Microblog",
  description: "A tiny Twitter-like microblogging app",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const viewer = await getViewer();

  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} min-h-dvh bg-gradient-to-b from-zinc-50 via-white to-zinc-50 font-sans antialiased text-zinc-900 selection:bg-zinc-900 selection:text-white`}
      >
        <header className="sticky top-0 z-10 border-b border-zinc-200/60 bg-white/80 backdrop-blur shadow-sm">
          <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-3">
            <Link href="/" className="text-sm font-semibold tracking-tight text-zinc-900">
              Microblog
            </Link>
            <nav className="flex items-center gap-1 text-sm text-zinc-700">
              {viewer ? (
                <>
                  <Link
                    href={`/u/${viewer.username}`}
                    className="rounded-full px-3 py-1.5 font-medium hover:bg-zinc-100"
                  >
                    @{viewer.username}
                  </Link>
                  <Link
                    href="/settings/profile"
                    className="rounded-full px-3 py-1.5 hover:bg-zinc-100"
                  >
                    Settings
                  </Link>
                  <form action="/api/auth/logout" method="post">
                    <button
                      type="submit"
                      className="rounded-full px-3 py-1.5 text-zinc-700 hover:bg-zinc-100"
                    >
                      Logout
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <Link href="/login" className="rounded-full px-3 py-1.5 hover:bg-zinc-100">
                    Login
                  </Link>
                  <Link
                    href="/signup"
                    className="rounded-full bg-zinc-900 px-4 py-1.5 font-semibold text-white hover:bg-zinc-800"
                  >
                    Sign up
                  </Link>
                </>
              )}
            </nav>
          </div>
        </header>
        <main className="mx-auto max-w-3xl px-4 py-8">{children}</main>
      </body>
    </html>
  );
}
