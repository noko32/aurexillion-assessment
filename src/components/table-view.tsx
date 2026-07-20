"use client";

import type { Ticket, TicketStatus } from "@/lib/types";
import { PriorityBadge } from "./ui/priority-badge";
import { StatusSelect } from "./ui/status-select";

interface TableViewProps {
  tickets: Ticket[];
  selectedId: string | null;
  pendingId: string | null;
  onSelect: (id: string) => void;
  onStatusChange: (id: string, status: TicketStatus) => void;
}

export function TableView({
  tickets,
  selectedId,
  pendingId,
  onSelect,
  onStatusChange,
}: TableViewProps) {
  return (
    <div className="space-y-3 md:space-y-0">
      {/* Mobile-only Stacked Card View (hidden on desktop) */}
      <div className="flex flex-col gap-3 md:hidden">
        {tickets.map((ticket) => {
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
              className={`flex flex-col gap-3 rounded-lg border p-4 transition-all focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                isSelected
                  ? "border-l-4 border-l-amber-500 border-y-zinc-200 border-r-zinc-200 dark:border-y-zinc-700 dark:border-r-zinc-700 bg-amber-50/10 dark:bg-amber-950/10"
                  : "border-zinc-200 bg-white hover:-translate-y-0.5 hover:shadow-md hover:border-zinc-300 dark:border-zinc-700 dark:bg-zinc-900 dark:hover:border-zinc-600"
              } ${isPending ? "opacity-60" : ""}`}
            >
              {/* Header/Title block */}
              <div>
                <p className="line-clamp-2 text-sm font-medium text-zinc-900 dark:text-zinc-100">
                  {ticket.title}
                </p>
                <div className="mt-1 flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400">
                  <span>{ticket.customerName}</span>
                  <span className="text-zinc-300 dark:text-zinc-700">•</span>
                  <span>{new Date(ticket.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              {/* Badges and action row */}
              <div
                className="flex items-center justify-between border-t border-zinc-100 pt-3 dark:border-zinc-800"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                    Priority:
                  </span>
                  <PriorityBadge priority={ticket.priority} />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                    Status:
                  </span>
                  <StatusSelect
                    value={ticket.status}
                    disabled={isPending}
                    onChange={(status) => onStatusChange(ticket.id, status)}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Desktop Standard Table View (hidden on mobile) */}
      <div className="hidden overflow-x-auto rounded-lg border border-zinc-200 bg-white md:block dark:border-zinc-700 dark:bg-zinc-900">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-200 bg-zinc-50 text-xs font-medium uppercase tracking-wider text-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
            <tr>
              <th className="px-4 py-3">Title</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Priority</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Created</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800">
            {tickets.map((ticket) => {
              const isSelected = ticket.id === selectedId;
              const isPending = ticket.id === pendingId;
              return (
                <tr
                  key={ticket.id}
                  onClick={() => onSelect(ticket.id)}
                  className={`cursor-pointer transition-colors ${
                    isSelected
                      ? "border-l-4 border-l-amber-500 bg-amber-50/10 dark:bg-amber-950/10"
                      : "hover:bg-zinc-50 dark:hover:bg-zinc-800/50"
                  } ${isPending ? "opacity-60" : ""}`}
                >
                  <td className="max-w-xs px-4 py-3">
                    <p className="line-clamp-2 font-medium text-zinc-900 dark:text-zinc-100">
                      {ticket.title}
                    </p>
                  </td>
                  <td className="px-4 py-3 text-zinc-600 dark:text-zinc-400">
                    {ticket.customerName}
                  </td>
                  <td className="px-4 py-3">
                    <PriorityBadge priority={ticket.priority} />
                  </td>
                  <td className="px-4 py-3" onClick={(e) => e.stopPropagation()}>
                    <StatusSelect
                      value={ticket.status}
                      disabled={isPending}
                      onChange={(status) => onStatusChange(ticket.id, status)}
                    />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-zinc-500 dark:text-zinc-400">
                    {new Date(ticket.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
