"use client";

import { useState } from "react";
import type { Ticket, TicketStatus } from "@/lib/types";
import { PriorityBadge } from "./ui/priority-badge";

interface KanbanViewProps {
  tickets: Ticket[];
  selectedId: string | null;
  pendingId: string | null;
  onSelect: (id: string) => void;
  onStatusChange: (id: string, status: TicketStatus) => void;
}

const columns: { status: TicketStatus; label: string; headerColor: string }[] = [
  { status: "open", label: "Open", headerColor: "bg-amber-500" },
  { status: "in_progress", label: "In Progress", headerColor: "bg-blue-500" },
  { status: "resolved", label: "Resolved", headerColor: "bg-green-500" },
];

export function KanbanView({
  tickets,
  selectedId,
  pendingId,
  onSelect,
  onStatusChange,
}: KanbanViewProps) {
  const [draggedId, setDraggedId] = useState<string | null>(null);
  const [dragOverColumn, setDragOverColumn] = useState<TicketStatus | null>(null);
  const [activeMobileTab, setActiveMobileTab] = useState<TicketStatus>("open");

  function handleDragStart(e: React.DragEvent, ticketId: string) {
    setDraggedId(ticketId);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", ticketId);
  }

  function handleDragOver(e: React.DragEvent, status: TicketStatus) {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDragOverColumn(status);
  }

  function handleDragLeave() {
    setDragOverColumn(null);
  }

  function handleDrop(e: React.DragEvent, targetStatus: TicketStatus) {
    e.preventDefault();
    const ticketId = e.dataTransfer.getData("text/plain");
    const ticket = tickets.find((t) => t.id === ticketId);
    if (ticket && ticket.status !== targetStatus) {
      onStatusChange(ticketId, targetStatus);
    }
    setDraggedId(null);
    setDragOverColumn(null);
  }

  function handleDragEnd() {
    setDraggedId(null);
    setDragOverColumn(null);
  }

  return (
    <div className="space-y-4">
      {/* Mobile-only Segmented Column Switcher */}
      <div className="flex rounded-lg bg-zinc-100 p-1 md:hidden dark:bg-zinc-800">
        {columns.map((col) => {
          const count = tickets.filter((t) => t.status === col.status).length;
          const isActive = activeMobileTab === col.status;
          return (
            <button
              key={col.status}
              onClick={() => setActiveMobileTab(col.status)}
              className={`flex flex-1 items-center justify-center gap-1.5 rounded-md py-2 text-xs font-semibold transition-all ${
                isActive
                  ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-900 dark:text-zinc-100"
                  : "text-zinc-500 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-100"
              }`}
            >
              <div className={`h-2 w-2 rounded-full ${col.headerColor}`} />
              <span>{col.label}</span>
              <span className="text-[10px] text-zinc-400">({count})</span>
            </button>
          );
        })}
      </div>

      {/* Desktop Grid Layout (standard 3 columns) */}
      <div className="hidden md:grid md:grid-cols-3 gap-4">
        {columns.map((col) => {
          const colTickets = tickets.filter((t) => t.status === col.status);
          const isOver = dragOverColumn === col.status;

          return (
            <div
              key={col.status}
              onDragOver={(e) => handleDragOver(e, col.status)}
              onDragLeave={handleDragLeave}
              onDrop={(e) => handleDrop(e, col.status)}
              className={`flex flex-col rounded-lg border transition-colors ${
                isOver
                  ? "border-blue-400 bg-blue-50/50 dark:border-blue-500 dark:bg-blue-950/20"
                  : "border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800/50"
              }`}
            >
              {/* Column header */}
              <div className="flex items-center gap-2 border-b border-zinc-200 px-3 py-2.5 dark:border-zinc-700">
                <div className={`h-2.5 w-2.5 rounded-full ${col.headerColor}`} />
                <span className="text-sm font-semibold text-zinc-700 dark:text-zinc-200">
                  {col.label}
                </span>
                <span className="ml-auto text-xs font-medium text-zinc-400">
                  {colTickets.length}
                </span>
              </div>

              {/* Cards */}
              <div className="flex min-h-[120px] flex-col gap-2 p-2">
                {colTickets.map((ticket) => {
                  const isSelected = ticket.id === selectedId;
                  const isPending = ticket.id === pendingId;
                  const isDragging = ticket.id === draggedId;

                  return (
                    <div
                      key={ticket.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, ticket.id)}
                      onDragEnd={handleDragEnd}
                      onClick={() => onSelect(ticket.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          onSelect(ticket.id);
                        }
                      }}
                      role="button"
                      tabIndex={0}
                      aria-pressed={isSelected}
                      aria-label={`Ticket: ${ticket.title}. Customer: ${ticket.customerName}. Priority: ${ticket.priority}. Status: ${ticket.status}`}
                      className={`cursor-grab rounded-md border bg-white p-3 shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-amber-500 active:cursor-grabbing dark:bg-zinc-900 ${
                        isDragging ? "opacity-40 scale-[0.98]" : "hover:-translate-y-0.5 hover:shadow-md"
                      } ${isPending ? "opacity-60" : ""} ${
                        isSelected
                          ? "border-l-4 border-l-amber-500 border-y-zinc-200 border-r-zinc-200 dark:border-y-zinc-700 dark:border-r-zinc-700 bg-amber-50/10 dark:bg-amber-950/10"
                          : "border-zinc-200 hover:border-zinc-300 dark:border-zinc-700 dark:hover:border-zinc-600"
                      }`}
                    >
                      <p className="line-clamp-2 text-sm font-medium text-zinc-800 dark:text-zinc-100">
                        {ticket.title}
                      </p>
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-xs text-zinc-500 dark:text-zinc-400">
                          {ticket.customerName}
                        </span>
                        <PriorityBadge priority={ticket.priority} />
                      </div>
                    </div>
                  );
                })}

                {colTickets.length === 0 && (
                  <div className="flex flex-1 items-center justify-center py-8 text-xs text-zinc-400">
                    {isOver ? "Drop here" : "No tickets"}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Mobile Single Column View (only rendered on mobile for active status tab) */}
      <div className="block md:hidden">
        {columns
          .filter((col) => col.status === activeMobileTab)
          .map((col) => {
            const colTickets = tickets.filter((t) => t.status === col.status);
            return (
              <div
                key={col.status}
                className="flex flex-col rounded-lg border border-zinc-200 bg-zinc-50 dark:border-zinc-700 dark:bg-zinc-800/50"
              >
                <div className="flex flex-col gap-2 p-2">
                  {colTickets.map((ticket) => {
                    const isSelected = ticket.id === selectedId;
                    const isPending = ticket.id === pendingId;

                    return (
                      <div
                        key={ticket.id}
                        onClick={() => onSelect(ticket.id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            onSelect(ticket.id);
                          }
                        }}
                        role="button"
                        tabIndex={0}
                        aria-pressed={isSelected}
                        aria-label={`Ticket: ${ticket.title}. Customer: ${ticket.customerName}. Priority: ${ticket.priority}. Status: ${ticket.status}`}
                        className={`rounded-md border bg-white p-4 shadow-sm transition-all focus:outline-none focus:ring-2 focus:ring-amber-500 dark:bg-zinc-900 ${
                          isPending ? "opacity-60" : ""
                        } ${
                          isSelected
                            ? "border-l-4 border-l-amber-500 border-y-zinc-200 border-r-zinc-200 dark:border-y-zinc-700 dark:border-r-zinc-700 bg-amber-50/10 dark:bg-amber-950/10"
                            : "border-zinc-200 hover:border-zinc-300 dark:border-zinc-700 dark:hover:border-zinc-600"
                        }`}
                      >
                        <p className="line-clamp-2 text-sm font-medium text-zinc-800 dark:text-zinc-100">
                          {ticket.title}
                        </p>
                        <div className="mt-2 flex items-center justify-between">
                          <span className="text-xs text-zinc-500 dark:text-zinc-400">
                            {ticket.customerName}
                          </span>
                          <PriorityBadge priority={ticket.priority} />
                        </div>
                      </div>
                    );
                  })}

                  {colTickets.length === 0 && (
                    <div className="py-16 text-center text-sm text-zinc-400">
                      No tickets in this status column
                    </div>
                  )}
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
}
