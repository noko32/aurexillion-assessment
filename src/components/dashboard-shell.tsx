"use client";

import { useState, useEffect, useCallback } from "react";
import type { Ticket, TicketStatus, TicketPriority } from "@/lib/types";
import { TableView } from "./table-view";
import { KanbanView } from "./kanban-view";
import { TicketDrawer } from "./ticket-drawer";
import { CreateModal } from "./create-modal";
import { Toast } from "./ui/toast";

type ViewMode = "table" | "kanban";

export function DashboardShell() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("table");
  const [statusFilter, setStatusFilter] = useState<TicketStatus | "all">("all");
  const [priorityFilter, setPriorityFilter] = useState<TicketPriority | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null);

  const fetchTickets = useCallback(async () => {
    setFetchError(null);
    try {
      const res = await fetch("/api/tickets");
      if (!res.ok) throw new Error("Failed to fetch tickets");
      const data: Ticket[] = await res.json();
      setTickets(data);
    } catch (err) {
      setFetchError(err instanceof Error ? err.message : "Failed to load tickets");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    fetchTickets();
  }, [fetchTickets]);

  const handleStatusChange = useCallback(
    async (ticketId: string, newStatus: TicketStatus) => {
      const ticket = tickets.find((t) => t.id === ticketId);
      if (!ticket || ticket.status === newStatus) return;

      const previousStatus = ticket.status;

      // Optimistic update
      setTickets((prev) =>
        prev.map((t) => (t.id === ticketId ? { ...t, status: newStatus } : t))
      );
      setPendingId(ticketId);

      try {
        const res = await fetch(`/api/tickets/${ticketId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ status: newStatus }),
        });

        if (!res.ok) throw new Error("Failed to update status");

        const updated: Ticket = await res.json();
        setTickets((prev) =>
          prev.map((t) => (t.id === ticketId ? updated : t))
        );
        setToast({ message: `Status updated to ${newStatus.replace("_", " ")}`, type: "success" });
      } catch {
        // Rollback
        setTickets((prev) =>
          prev.map((t) => (t.id === ticketId ? { ...t, status: previousStatus } : t))
        );
        setToast({ message: "Failed to update status — rolled back", type: "error" });
      } finally {
        setPendingId(null);
      }
    },
    [tickets]
  );

  // Filter tickets by search query first to get the active workspace set
  const searchFilteredTickets = tickets.filter((t) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      t.title.toLowerCase().includes(q) ||
      t.customerName.toLowerCase().includes(q)
    );
  });

  // For Status options: count tickets that match search AND priority filter
  const statusFacetedTickets = searchFilteredTickets.filter((t) => {
    return priorityFilter === "all" || t.priority === priorityFilter;
  });

  const statusCounts = {
    all: statusFacetedTickets.length,
    open: statusFacetedTickets.filter((t) => t.status === "open").length,
    in_progress: statusFacetedTickets.filter((t) => t.status === "in_progress").length,
    resolved: statusFacetedTickets.filter((t) => t.status === "resolved").length,
  };

  // For Priority options: count tickets that match search AND status filter
  const priorityFacetedTickets = searchFilteredTickets.filter((t) => {
    return statusFilter === "all" || t.status === statusFilter;
  });

  const priorityCounts = {
    all: priorityFacetedTickets.length,
    low: priorityFacetedTickets.filter((t) => t.priority === "low").length,
    medium: priorityFacetedTickets.filter((t) => t.priority === "medium").length,
    high: priorityFacetedTickets.filter((t) => t.priority === "high").length,
  };

  // Client-side filtering & search matching (for the main list/board display)
  const filteredTickets = searchFilteredTickets.filter((t) => {
    const matchesStatus = statusFilter === "all" || t.status === statusFilter;
    const matchesPriority = priorityFilter === "all" || t.priority === priorityFilter;
    return matchesStatus && matchesPriority;
  });

  const selectedTicket = tickets.find((t) => t.id === selectedId) ?? null;

  return (
    <div className="flex h-full flex-col">
      {/* Toast */}
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onDismiss={() => setToast(null)}
        />
      )}

      {/* Toolbar */}
      <div className="border-b border-zinc-200 bg-white px-4 py-3 dark:border-zinc-700 dark:bg-zinc-900">
        <div className="flex flex-wrap items-center gap-3">
          {/* Search */}
          <div className="relative flex-1 md:max-w-xs">
            <svg
              className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by title or customer..."
              className="w-full rounded-md border border-zinc-300 py-2 pl-9 pr-3 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-100"
            />
          </div>

          {/* Status filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as TicketStatus | "all")}
            className="appearance-none rounded-md border border-zinc-300 bg-[length:16px_16px] bg-[right_8px_center] bg-no-repeat py-2 pl-3 pr-8 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-200"
            style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%239ca3af' stroke-width='2'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")` }}
          >
            <option value="all">All Statuses ({statusCounts.all})</option>
            <option value="open">Open ({statusCounts.open})</option>
            <option value="in_progress">In Progress ({statusCounts.in_progress})</option>
            <option value="resolved">Resolved ({statusCounts.resolved})</option>
          </select>

          {/* Priority filter */}
          <select
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value as TicketPriority | "all")}
            className="appearance-none rounded-md border border-zinc-300 bg-[length:16px_16px] bg-[right_8px_center] bg-no-repeat py-2 pl-3 pr-8 text-sm focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-200"
            style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%239ca3af' stroke-width='2'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19 9l-7 7-7-7'/%3E%3C/svg%3E")` }}
          >
            <option value="all">All Priorities ({priorityCounts.all})</option>
            <option value="low">Low ({priorityCounts.low})</option>
            <option value="medium">Medium ({priorityCounts.medium})</option>
            <option value="high">High ({priorityCounts.high})</option>
          </select>

          {/* Reset Filters button */}
          {(statusFilter !== "all" || priorityFilter !== "all" || searchQuery !== "") && (
            <button
              onClick={() => {
                setStatusFilter("all");
                setPriorityFilter("all");
                setSearchQuery("");
              }}
              className="rounded-md border border-zinc-300 px-3 py-2 text-sm font-medium text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900 dark:border-zinc-700 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 transition-all"
            >
              Reset Filters
            </button>
          )}

          {/* View toggle */}
          <div className="flex rounded-lg bg-zinc-100 p-1 dark:bg-zinc-800">
            <button
              onClick={() => setViewMode("table")}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-all ${
                viewMode === "table"
                  ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-900 dark:text-zinc-100"
                  : "text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              Table
            </button>
            <button
              onClick={() => setViewMode("kanban")}
              className={`rounded-md px-3 py-1.5 text-sm font-medium transition-all ${
                viewMode === "kanban"
                  ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-900 dark:text-zinc-100"
                  : "text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              Kanban
            </button>
          </div>

          {/* Create button */}
          <button
            onClick={() => setShowCreate(true)}
            className="ml-auto rounded-md bg-gradient-to-r from-amber-500 to-amber-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:from-amber-600 hover:to-amber-700 transition-all focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2"
          >
            + Create Ticket
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 overflow-y-auto p-4">
        {/* Loading skeleton */}
        {loading && (
          <div className="space-y-3">
            {[...Array(5)].map((_, i) => (
              <div
                key={i}
                className="h-16 animate-pulse rounded-lg bg-zinc-200 dark:bg-zinc-800"
              />
            ))}
          </div>
        )}

        {/* Fetch error */}
        {!loading && fetchError && (
          <div className="flex flex-col items-center gap-4 rounded-lg border border-red-200 bg-red-50 p-8 text-center dark:border-red-900 dark:bg-red-950/20">
            <p className="text-sm font-medium text-red-700 dark:text-red-400">
              {fetchError}
            </p>
            <button
              onClick={() => { setLoading(true); fetchTickets(); }}
              className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        )}

        {/* Empty state */}
        {!loading && !fetchError && filteredTickets.length === 0 && (
          <div className="flex flex-col items-center gap-4 py-16 text-center">
            <div className="text-4xl text-zinc-300 dark:text-zinc-600">
              <svg className="mx-auto h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
            </div>
            {searchQuery || statusFilter !== "all" || priorityFilter !== "all" ? (
              <>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  No tickets match the current filters.
                </p>
                <button
                  onClick={() => { setSearchQuery(""); setStatusFilter("all"); setPriorityFilter("all"); }}
                  className="text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
                >
                  Reset Filters
                </button>
              </>
            ) : (
              <>
                <p className="text-sm text-zinc-500 dark:text-zinc-400">
                  No support tickets yet.
                </p>
                <button
                  onClick={() => setShowCreate(true)}
                  className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                >
                  Create Your First Ticket
                </button>
              </>
            )}
          </div>
        )}

        {/* Views */}
        {!loading && !fetchError && filteredTickets.length > 0 && (
          <>
            {viewMode === "table" ? (
              <TableView
                tickets={filteredTickets}
                selectedId={selectedId}
                pendingId={pendingId}
                onSelect={setSelectedId}
                onStatusChange={handleStatusChange}
              />
            ) : (
              <KanbanView
                tickets={filteredTickets}
                selectedId={selectedId}
                pendingId={pendingId}
                onSelect={setSelectedId}
                onStatusChange={handleStatusChange}
              />
            )}
          </>
        )}
      </div>

      {/* Slide-over drawer */}
      {selectedTicket && (
        <TicketDrawer
          ticket={selectedTicket}
          pendingId={pendingId}
          onClose={() => setSelectedId(null)}
          onStatusChange={handleStatusChange}
        />
      )}

      {/* Create modal */}
      {showCreate && (
        <CreateModal
          onClose={() => setShowCreate(false)}
          onCreated={fetchTickets}
          onToast={(msg, type) => setToast({ message: msg, type })}
        />
      )}
    </div>
  );
}
