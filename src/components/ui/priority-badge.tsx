import type { TicketPriority } from "@/lib/types";

const priorityConfig: Record<TicketPriority, { label: string; classes: string }> = {
  low: { label: "Low", classes: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400" },
  medium: { label: "Medium", classes: "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300" },
  high: { label: "High", classes: "bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300" },
};

export function PriorityBadge({ priority }: { priority: TicketPriority }) {
  const config = priorityConfig[priority];
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${config.classes}`}>
      {config.label}
    </span>
  );
}
