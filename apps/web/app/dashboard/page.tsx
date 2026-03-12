'use client';

import { useWebsites, useAddWebsite } from '@/hooks/useWebsites';
import { useAuth } from '@clerk/nextjs';
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react';

export default function DashboardPage(): React.JSX.Element {
  const { isLoaded, userId } = useAuth();
  const router = useRouter();
  const { data: websites, isLoading } = useWebsites();
  const addWebsite = useAddWebsite();
  
  const [newUrl, setNewUrl] = useState('');
  const [newName, setNewName] = useState('');

  useEffect(() => {
    if (isLoaded && !userId) {
      router.push('/');
    }
  }, [isLoaded, userId, router]);

  if (!isLoaded || !userId) {
    return <div className="p-8">Loading dashboard...</div>;
  }

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUrl || !newName) return;
    addWebsite.mutate({ name: newName, url: newUrl });
    setNewName('');
    setNewUrl('');
  };

  return (
    <div className="container mx-auto py-10 max-w-5xl space-y-8 px-4">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-zinc-500">Manage your monitored websites and track uptime.</p>
      </div>

      <div className="border border-zinc-200 dark:border-zinc-800 rounded-xl bg-white dark:bg-zinc-950 p-6 shadow-sm">
        <h2 className="text-lg font-semibold mb-1">Add New Monitor</h2>
        <p className="text-sm text-zinc-500 mb-4">Enter a website URL to start tracking its uptime.</p>
        <form onSubmit={handleAdd} className="flex flex-col sm:flex-row gap-4">
          <input 
            type="text" 
            placeholder="Name (e.g., Marketing Site)" 
            value={newName} 
            onChange={(e) => setNewName(e.target.value)}
            className="flex-1 h-10 px-3 rounded-md border border-zinc-200 dark:border-zinc-800 bg-background text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
            required
          />
          <input 
            type="url" 
            placeholder="https://example.com" 
            value={newUrl} 
            onChange={(e) => setNewUrl(e.target.value)}
            className="flex-1 h-10 px-3 rounded-md border border-zinc-200 dark:border-zinc-800 bg-background text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400"
            required
          />
          <button 
            type="submit" 
            disabled={addWebsite.isPending}
            className="h-10 px-4 py-2 bg-zinc-900 text-zinc-50 hover:bg-zinc-900/90 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-50/90 inline-flex items-center justify-center rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400 disabled:pointer-events-none disabled:opacity-50"
          >
            {addWebsite.isPending ? 'Adding...' : 'Monitor'}
          </button>
        </form>
      </div>

      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Active Monitors</h2>
        
        {isLoading ? (
          <div className="animate-pulse flex flex-col gap-4">
             <div className="h-20 bg-zinc-100 dark:bg-zinc-800 rounded-lg"></div>
             <div className="h-20 bg-zinc-100 dark:bg-zinc-800 rounded-lg"></div>
          </div>
        ) : (
          <div className="space-y-4">
            {websites?.map((site) => (
              <details key={site.id} className="group border border-zinc-200 dark:border-zinc-800 rounded-lg bg-white dark:bg-zinc-950 shadow-sm overflow-hidden [&_summary::-webkit-details-marker]:hidden cursor-pointer selection:bg-transparent">
                <summary className="flex items-center justify-between p-4 font-medium transition-colors hover:bg-zinc-50 dark:hover:bg-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-400">
                  <div className="flex items-center gap-4">
                    <div className={`w-3 h-3 rounded-full shadow-[0_0_10px_rgba(0,0,0,0.2)] ${site.status === 'up' ? 'bg-emerald-500 shadow-emerald-500/50' : 'bg-rose-500 shadow-rose-500/50 animate-pulse'}`} />
                    <div className="text-left">
                      <div className="font-semibold text-lg leading-none mb-1">{site.name}</div>
                      <div className="text-sm text-zinc-500 font-normal">{site.url}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 border-transparent bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50">
                      {site.uptime90}% 30-Day
                    </span>
                    {/* SVG Chevron */}
                    <svg className="h-4 w-4 shrink-0 transition-transform duration-200 group-open:rotate-180 text-zinc-500" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="6 9 12 15 18 9"></polyline></svg>
                  </div>
                </summary>
                
                <div className="px-6 pb-6 pt-2 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 cursor-default">
                  <div className="space-y-4 mt-4">
                    <h4 className="text-sm font-medium mb-3 flex justify-between">
                      <span>Uptime History (Last 30 Checks)</span>
                      <span className="text-xs text-zinc-500 font-normal">Updated minute ago</span>
                    </h4>
                    
                    <div className="flex items-end gap-1 h-12 w-full">
                      {site.ticks.map((tick, idx) => (
                        <div
                          key={idx}
                          className={`flex-1 rounded-sm ${tick.isUp ? 'bg-emerald-500 hover:bg-emerald-400' : 'bg-rose-500 hover:bg-rose-400'}`}
                          style={{ height: tick.isUp ? '100%' : '100%', opacity: tick.isUp ? 0.8 : 1 }}
                          title={`${new Date(tick.timestamp).toLocaleTimeString()}: ${tick.isUp ? 'Operational' : 'Downtime'}`}
                        />
                      ))}
                    </div>
                    
                    <div className="flex justify-between text-xs text-zinc-500 uppercase tracking-wider font-semibold mt-2">
                      <span>30 mins ago</span>
                      <span>Now</span>
                    </div>
                  </div>
                </div>
              </details>
            ))}
            
            {websites?.length === 0 && (
              <div className="text-center py-12 border border-dashed rounded-lg">
                <p className="text-zinc-500">No monitors added yet. Add one above.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}