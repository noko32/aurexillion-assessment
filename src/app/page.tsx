import { DashboardShell } from "@/components/dashboard-shell";

export default function Home() {
  return (
    <div className="flex h-full w-full bg-zinc-50 dark:bg-zinc-950">
      {/* 1. Desktop Left Sidebar Navigation */}
      <aside className="hidden w-64 border-r border-zinc-200 bg-white p-5 md:flex md:flex-col dark:border-zinc-800 dark:bg-zinc-900">
        {/* Brand Header */}
        <div className="mb-8 flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 via-amber-500 to-amber-600 text-white shadow-md shadow-amber-500/20">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div>
            <h1 className="text-sm font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              AUREXILLION
            </h1>
            <p className="text-[10px] font-semibold tracking-wider text-zinc-400 uppercase">
              Triage Nexus
            </p>
          </div>
        </div>

        {/* Navigation links (SaaS feel) */}
        <nav className="flex-1 space-y-1">
          <div className="flex items-center gap-3 rounded-lg bg-amber-50 px-3 py-2.5 text-xs font-semibold text-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
            <span>Support Dashboard</span>
          </div>
        </nav>

        {/* Live System Environment Card */}
        <div className="mt-auto rounded-xl border border-zinc-100 bg-zinc-50/50 p-4 dark:border-zinc-800/60 dark:bg-zinc-800/20">
          <div className="flex items-center justify-between mb-1.5">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              System Environment
            </span>
            <span className="flex h-1.5 w-1.5 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
            </span>
          </div>
          <p className="text-xs font-semibold text-zinc-700 dark:text-zinc-300">
            Active session
          </p>
          <p className="text-[10px] text-zinc-400 font-medium">
            Database: PostgreSQL (Local)
          </p>
        </div>
      </aside>

      {/* 2. Main Area Panel */}
      <main className="flex flex-1 flex-col h-full min-w-0 overflow-hidden">
        {/* Mobile Header (Hidden on Desktop) */}
        <header className="flex items-center justify-between border-b border-zinc-200 bg-white px-4 py-3 md:hidden dark:border-zinc-800 dark:bg-zinc-900">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-amber-400 via-amber-500 to-amber-600 text-white shadow-md shadow-amber-500/20">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <h1 className="text-sm font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
              AUREXILLION
            </h1>
          </div>
          <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-bold uppercase text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400">
            Triage
          </span>
        </header>

        {/* Embedded Dashboard View */}
        <div className="flex-1 overflow-hidden flex flex-col">
          <DashboardShell />
        </div>
      </main>
    </div>
  );
}
