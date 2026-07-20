import { NextRequest, NextResponse } from "next/server";
import { eq, and } from "drizzle-orm";
import { db } from "@/lib/db";
import { tickets, customers } from "@/lib/schema";
import { createTicketSchema } from "@/lib/validation";
import type { Ticket, TicketStatus, TicketPriority } from "@/lib/types";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = request.nextUrl;
    const statusFilter = searchParams.get("status") as TicketStatus | null;
    const priorityFilter = searchParams.get("priority") as TicketPriority | null;

    const conditions = [];
    if (statusFilter && ["open", "in_progress", "resolved"].includes(statusFilter)) {
      conditions.push(eq(tickets.status, statusFilter));
    }
    if (priorityFilter && ["low", "medium", "high"].includes(priorityFilter)) {
      conditions.push(eq(tickets.priority, priorityFilter));
    }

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
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(tickets.createdAt);

    const result: Ticket[] = rows.map((r) => ({
      id: r.id,
      title: r.title,
      description: r.description,
      customerName: r.customerName ?? "Unknown",
      customerEmail: r.customerEmail ?? "",
      status: r.status,
      priority: r.priority,
      createdAt: r.createdAt.toISOString(),
      updatedAt: r.updatedAt.toISOString(),
    }));

    return NextResponse.json(result);
  } catch (error) {
    console.error("GET /api/tickets error:", error);
    return NextResponse.json(
      { error: "Failed to fetch tickets" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const parsed = createTicketSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { title, description, customerName, customerEmail, priority } =
      parsed.data;

    // If a customer with this email already exists, we reuse their ID to avoid duplicating profiles.
    // Otherwise, we register a new customer row first.
    const existingCustomers = await db
      .select()
      .from(customers)
      .where(eq(customers.email, customerEmail))
      .limit(1);

    let customerId: string;

    if (existingCustomers.length > 0) {
      customerId = existingCustomers[0].id;
    } else {
      const [newCustomer] = await db
        .insert(customers)
        .values({ name: customerName, email: customerEmail })
        .returning();
      customerId = newCustomer.id;
    }

    const [newTicket] = await db
      .insert(tickets)
      .values({ title, description, customerId, priority })
      .returning();

    const result: Ticket = {
      id: newTicket.id,
      title: newTicket.title,
      description: newTicket.description,
      customerName,
      customerEmail,
      status: newTicket.status,
      priority: newTicket.priority,
      createdAt: newTicket.createdAt.toISOString(),
      updatedAt: newTicket.updatedAt.toISOString(),
    };

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("POST /api/tickets error:", error);
    return NextResponse.json(
      { error: "Failed to create ticket" },
      { status: 500 }
    );
  }
}
