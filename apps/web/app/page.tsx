import React from "react";
import Link from "next/link";
import { SignInButton } from "@clerk/nextjs";

export default function Page(): React.JSX.Element {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] px-4 text-center py-20 bg-gradient-to-b from-white to-zinc-50 dark:from-zinc-950 dark:to-zinc-900 border-none">
      
      <div className="inline-flex items-center rounded-full border border-zinc-200 dark:border-zinc-800 px-3 py-1 mb-8 text-sm bg-white dark:bg-zinc-950 shadow-sm">
        <span className="flex h-2 w-2 rounded-full bg-emerald-500 mr-2 animate-pulse"></span>
        Status: All systems operational
      </div>

      <div className="space-y-6 max-w-3xl">
        <h1 className="text-5xl font-extrabold tracking-tight sm:text-7xl font-sans bg-clip-text text-transparent bg-gradient-to-r from-zinc-900 to-zinc-500 dark:from-white dark:to-zinc-400">
          Never miss a single second of <span className="text-emerald-500">Downtime</span>.
        </h1>
        <p className="text-xl text-zinc-500 max-w-2xl mx-auto leading-relaxed">
          Monitor your websites, APIs, and servers in real-time. Get notified immediately when something goes wrong and track historical uptime with beautiful, intuitive dashboards.
        </p>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 mt-10">
        <SignInButton mode="modal">
          <button className="h-12 px-8 bg-zinc-900 text-zinc-50 hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200 inline-flex items-center justify-center rounded-lg text-lg font-medium transition-all shadow-lg active:scale-95">
            Start Monitoring for Free
          </button>
        </SignInButton>
        <Link href="#features">
          <button className="h-12 px-8 bg-white text-zinc-900 border border-zinc-200 hover:bg-zinc-50 dark:bg-zinc-950 dark:text-zinc-100 dark:border-zinc-800 dark:hover:bg-zinc-900 inline-flex items-center justify-center rounded-lg text-lg font-medium transition-all active:scale-95">
            View Features
          </button>
        </Link>
      </div>

      <div id="features" className="mt-32 w-full max-w-5xl text-left grid md:grid-cols-3 gap-8">
        <div className="bg-white dark:bg-zinc-950 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 rounded-xl flex items-center justify-center mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
          </div>
          <h3 className="text-xl font-bold mb-2 text-zinc-900 dark:text-zinc-100">Global Pinging</h3>
          <p className="text-zinc-500">We check your site every minute from multiple locations across the globe to ensure accurate uptime reporting.</p>
        </div>
        <div className="bg-white dark:bg-zinc-950 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl flex items-center justify-center mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/></svg>
          </div>
          <h3 className="text-xl font-bold mb-2 text-zinc-900 dark:text-zinc-100">Instant Alerts</h3>
          <p className="text-zinc-500">Get notified via Email, Slack, or SMS the second your site goes down, keeping downtime to an absolute minimum.</p>
        </div>
        <div className="bg-white dark:bg-zinc-950 p-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-xl flex items-center justify-center mb-4">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M9 21V9"/></svg>
          </div>
          <h3 className="text-xl font-bold mb-2 text-zinc-900 dark:text-zinc-100">Beautiful Dashboards</h3>
          <p className="text-zinc-500">Share public status pages with your customers or keep detailed private metrics for your internal engineering team.</p>
        </div>
      </div>
    </div>
  )
}
