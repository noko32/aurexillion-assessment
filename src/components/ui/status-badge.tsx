import type { TicketStatus } from "@/lib/types";

const statusConfig: Record<TicketStatus, { label: string; classes: string }> = {
  open: { label: "Open", classes: "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300" },
  in_progress: { label: "In Progress", classes: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300" },
  resolved: { label: "Resolved", classes: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-300" },
};

export function StatusBadge({ status }: { status: TicketStatus }) {
  const config = statusConfig[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${config.classes} ${status === "open" ? "triage-pulse-ring" : ""}`}>
      {status === "open" && (
        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
      )}
      {status === "in_progress" && (
        <span className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-pulse" />
      )}
      {status === "resolved" && (
        <span className="h-1.5 w-1.5 rounded-full bg-green-500" />
      )}
      <span>{config.label}</span>
    </span>
  );
}
