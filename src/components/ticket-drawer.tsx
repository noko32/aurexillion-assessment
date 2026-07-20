"use client";

import { useEffect, useRef, useState } from "react";
import type { Ticket, TicketStatus, Comment } from "@/lib/types";
import { PriorityBadge } from "./ui/priority-badge";
import { StatusSelect } from "./ui/status-select";

interface TicketDrawerProps {
  ticket: Ticket;
  pendingId: string | null;
  onClose: () => void;
  onStatusChange: (id: string, status: TicketStatus) => void;
}

export function TicketDrawer({
  ticket,
  pendingId,
  onClose,
  onStatusChange,
}: TicketDrawerProps) {
  const drawerRef = useRef<HTMLDivElement>(null);
  const [commentText, setCommentText] = useState("");
  const [commentsList, setCommentsList] = useState<Comment[]>([]);
  const [fetchingComments, setCommentsLoading] = useState(false);
  const [submittingComment, setSubmittingComment] = useState(false);

  useEffect(() => {
    async function loadComments() {
      setCommentsLoading(true);
      try {
        const res = await fetch(`/api/tickets/${ticket.id}`);
        if (res.ok) {
          const data: Ticket = await res.json();
          setCommentsList(data.comments || []);
        }
      } catch (err) {
        console.error("Failed to load comments:", err);
      } finally {
        setCommentsLoading(false);
      }
    }
    loadComments();
  }, [ticket.id]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  async function handleAddComment(e: React.FormEvent) {
    e.preventDefault();
    if (!commentText.trim() || submittingComment) return;

    setSubmittingComment(true);
    const originalText = commentText;
    setCommentText("");

    try {
      const res = await fetch(`/api/tickets/${ticket.id}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: originalText }),
      });

      if (!res.ok) throw new Error("Comment submission failed");

      const newComment: Comment = await res.json();
      setCommentsList((prev) => [...prev, newComment]);
    } catch (err) {
      console.error(err);
      setCommentText(originalText);
    } finally {
      setSubmittingComment(false);
    }
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/20 md:hidden"
        onClick={onClose}
      />

      {/* Drawer panel */}
      <div
        ref={drawerRef}
        role="dialog"
        aria-modal="true"
        aria-label={`Details for ticket: ${ticket.title}`}
        className="fixed inset-y-0 right-0 z-50 flex w-full flex-col border-l border-zinc-200 bg-white shadow-xl focus:outline-none md:w-[420px] dark:border-zinc-700 dark:bg-zinc-900"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4 dark:border-zinc-700">
          <h2 className="text-sm font-semibold text-zinc-500 dark:text-zinc-400">
            Ticket Details
          </h2>
          <button
            onClick={onClose}
            aria-label="Close details panel"
            className="rounded p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-600 focus:outline-none focus:ring-2 focus:ring-amber-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-300"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-5">
          <div className="space-y-6">
            {/* Title */}
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
              {ticket.title}
            </h3>

            {/* Status + Priority grid */}
            <div className="grid grid-cols-2 gap-4 border-b border-zinc-100 pb-5 dark:border-zinc-800">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                  Status
                </label>
                <StatusSelect
                  value={ticket.status}
                  disabled={ticket.id === pendingId}
                  onChange={(status) => onStatusChange(ticket.id, status)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-400 dark:text-zinc-500">
                  Priority
                </label>
                <div className="flex h-[38px] items-center">
                  <PriorityBadge priority={ticket.priority} />
                </div>
              </div>
            </div>

            {/* Customer Info */}
            <div className="rounded-md bg-zinc-50 p-4 dark:bg-zinc-800">
              <p className="mb-1 text-xs font-medium uppercase tracking-wider text-zinc-400">
                Customer
              </p>
              <p className="text-sm font-medium text-zinc-800 dark:text-zinc-200">
                {ticket.customerName}
              </p>
              <a
                href={`mailto:${ticket.customerEmail}`}
                className="text-sm text-amber-600 hover:underline dark:text-amber-400"
              >
                {ticket.customerEmail}
              </a>
            </div>

            {/* Description */}
            <div>
              <p className="mb-2 text-xs font-medium uppercase tracking-wider text-zinc-400">
                Description
              </p>
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
                {ticket.description}
              </p>
            </div>

            {/* Dates */}
            <div className="space-y-2 border-t border-zinc-200 pt-4 dark:border-zinc-700">
              <div className="flex justify-between text-xs text-zinc-500 dark:text-zinc-400">
                <span>Created</span>
                <span>{new Date(ticket.createdAt).toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-xs text-zinc-500 dark:text-zinc-400">
                <span>Last Updated</span>
                <span>{new Date(ticket.updatedAt).toLocaleString()}</span>
              </div>
            </div>

            {/* Comments & Activity Timeline */}
            <div className="border-t border-zinc-200 pt-5 dark:border-zinc-700">
              <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Activity Notes
              </p>

              <form onSubmit={handleAddComment} className="mb-4">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={commentText}
                    onChange={(e) => setCommentText(e.target.value)}
                    placeholder="Write an internal note..."
                    disabled={submittingComment}
                    className="flex-1 rounded-md border border-zinc-300 px-3 py-1.5 text-xs focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
                  />
                  <button
                    type="submit"
                    disabled={submittingComment || !commentText.trim()}
                    className="rounded-md bg-amber-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-amber-700 disabled:opacity-50 transition-colors"
                  >
                    Add
                  </button>
                </div>
              </form>

              {fetchingComments && commentsList.length === 0 ? (
                <div className="animate-pulse space-y-2">
                  <div className="h-10 rounded bg-zinc-100 dark:bg-zinc-800" />
                  <div className="h-10 rounded bg-zinc-100 dark:bg-zinc-800" />
                </div>
              ) : commentsList.length === 0 ? (
                <p className="text-xs italic text-zinc-400">
                  No internal notes left on this ticket.
                </p>
              ) : (
                <div className="relative border-l border-zinc-200 pl-4 space-y-4 dark:border-zinc-700">
                  {commentsList.map((comment) => (
                    <div key={comment.id} className="relative text-xs">
                      <span className="absolute -left-[21px] top-1.5 flex h-2.5 w-2.5 items-center justify-center rounded-full border border-white bg-zinc-300 dark:border-zinc-900 dark:bg-zinc-700" />
                      
                      <div className="flex items-center justify-between text-zinc-400">
                        <span className="font-semibold text-zinc-600 dark:text-zinc-300">Staff Note</span>
                        <span>{new Date(comment.createdAt).toLocaleDateString()}</span>
                      </div>
                      <p className="mt-1 leading-relaxed text-zinc-600 dark:text-zinc-400">
                        {comment.text}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
