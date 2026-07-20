import { NextRequest, NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/lib/db";
import { tickets, comments } from "@/lib/schema";
import { createCommentSchema } from "@/lib/validation";
import type { Comment } from "@/lib/types";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = createCommentSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    // Verify ticket exists first
    const existing = await db
      .select({ id: tickets.id })
      .from(tickets)
      .where(eq(tickets.id, id))
      .limit(1);

    if (existing.length === 0) {
      return NextResponse.json(
        { error: "Ticket not found" },
        { status: 404 }
      );
    }

    // Insert new comment
    const [newComment] = await db
      .insert(comments)
      .values({
        ticketId: id,
        text: parsed.data.text,
      })
      .returning();

    const result: Comment = {
      id: typeof newComment.id === "string" ? newComment.id : String(newComment.id),
      ticketId: typeof newComment.ticketId === "string" ? newComment.ticketId : String(newComment.ticketId),
      text: newComment.text,
      createdAt: newComment.createdAt.toISOString(),
    };

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("POST /api/tickets/[id]/comments error:", error);
    return NextResponse.json(
      { error: "Failed to create comment" },
      { status: 500 }
    );
  }
}
