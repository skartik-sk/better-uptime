import React from "react";
import { Geist, Geist_Mono, JetBrains_Mono } from "next/font/google"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { cn } from "@/lib/utils";
import { ClerkProvider, SignInButton, SignUpButton, Show, UserButton } from "@clerk/nextjs";
import Link from "next/link";
import Providers from "@/components/providers";

const fontSans = Geist({
  subsets: ["latin"],
  variable: "--font-sans",
})

const jetbrainsMono = JetBrains_Mono({subsets:['latin'],variable:'--font-mono'})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>): React.JSX.Element {
  return (
    <ClerkProvider>
      <html
        lang="en"
        suppressHydrationWarning
        className={cn("antialiased", fontSans.variable, "font-mono", jetbrainsMono.variable)}
      >
        <body>
          <Providers>
            <ThemeProvider>
              <div className="min-h-screen bg-background text-foreground flex flex-col font-sans">
                <header className="border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-950 px-6 py-4 flex items-center justify-between sticky top-0 z-50">
                  <Link href="/" className="font-bold text-xl tracking-tight flex items-center gap-2">
                    <div className="w-6 h-6 rounded-md bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 flex items-center justify-center">
                      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="w-3.5 h-3.5"><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></svg>
                    </div>
                    UpMonitor
                  </Link>
                  <div className="flex items-center space-x-4">
                    <Show when="signed-out">
                      <div className="flex gap-2 text-sm font-medium">
                        <SignInButton mode="modal">
                          <button className="px-4 py-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-md transition-colors">Log In</button>
                        </SignInButton>
                        <SignUpButton mode="modal">
                          <button className="px-4 py-2 bg-zinc-900 text-zinc-50 hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200 rounded-md transition-colors">Sign Up</button>
                        </SignUpButton>
                      </div>
                    </Show>
                    <Show when="signed-in">
                      <Link href="/dashboard" className="text-sm font-medium hover:text-zinc-600 dark:hover:text-zinc-300 mr-2 transition-colors">Dashboard</Link>
                      <UserButton />
                    </Show>
                  </div>
                </header>
                <main className="flex-1">
                  {children}
                </main>
              </div>
            </ThemeProvider>
          </Providers>
        </body>
      </html>
    </ClerkProvider>
  )
}
