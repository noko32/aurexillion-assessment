import { NextRequest, NextResponse } from "next/server";
import { eq, asc } from "drizzle-orm";
import { db } from "@/lib/db";
import { tickets, customers, comments } from "@/lib/schema";
import { updateTicketSchema } from "@/lib/validation";
import type { Ticket, Comment } from "@/lib/types";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const rows = await db
      .select({
        id: tickets.id,
        title: tickets.title,
        description: tickets.description,
        customerName: customers.name,
        customerEmail: customers.email,
        status: tickets.status,
        priority: tickets.priority,
        createdAt: tickets.createdAt,
        updatedAt: tickets.updatedAt,
      })
      .from(tickets)
      .leftJoin(customers, eq(tickets.customerId, customers.id))
      .where(eq(tickets.id, id))
      .limit(1);

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "Ticket not found" },
        { status: 404 }
      );
    }

    // Fetch child comments for this ticket
    const commentRows = await db
      .select()
      .from(comments)
      .where(eq(comments.ticketId, id))
      .orderBy(asc(comments.createdAt));

    const commentsList: Comment[] = commentRows.map((c) => ({
      id: colIdToString(c.id),
      ticketId: colIdToString(c.ticketId),
      text: c.text,
      createdAt: c.createdAt.toISOString(),
    }));

    const r = rows[0];
    const result: Ticket = {
      id: colIdToString(r.id),
      title: r.title,
      description: r.description,
      customerName: r.customerName ?? "Unknown",
      customerEmail: r.customerEmail ?? "",
      status: r.status,
      priority: r.priority,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
      comments: commentsList,
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error("GET /api/tickets/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to fetch ticket" },
      { status: 500 }
    );
  }
}

// Utility to convert ID columns safely
function colIdToString(idVal: any): string {
  return typeof idVal === "string" ? idVal : String(idVal);
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();
    const parsed = updateTicketSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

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

    const updateData: Record<string, unknown> = {
      updatedAt: new Date(),
    };
    if (parsed.data.status) updateData.status = parsed.data.status;
    if (parsed.data.description) updateData.description = parsed.data.description;

    const [updated] = await db
      .update(tickets)
      .set(updateData)
      .where(eq(tickets.id, id))
      .returning();

    const rows = await db
      .select({
        id: tickets.id,
        title: tickets.title,
        description: tickets.description,
        customerName: customers.name,
        customerEmail: customers.email,
        status: tickets.status,
        priority: tickets.priority,
        createdAt: tickets.createdAt,
        updatedAt: tickets.updatedAt,
      })
      .from(tickets)
      .leftJoin(customers, eq(tickets.customerId, customers.id))
      .where(eq(tickets.id, updated.id))
      .limit(1);

    const r = rows[0];
    const result: Ticket = {
      id: colIdToString(r.id),
      title: r.title,
      description: r.description,
      customerName: r.customerName ?? "Unknown",
      customerEmail: r.customerEmail ?? "",
      status: r.status,
      priority: r.priority,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error("PATCH /api/tickets/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update ticket" },
      { status: 500 }
    );
  }
}
