import { describe, it, expect, vi, beforeEach } from "vitest";
import { GET as getTickets, POST as createTicket } from "@/app/api/tickets/route";
import { GET as getTicket, PATCH as updateTicket } from "@/app/api/tickets/[id]/route";
import { NextRequest } from "next/server";

let mockTickets: any[] = [];
let mockCustomers: any[] = [];
let mockComments: any[] = [];

beforeEach(() => {
  mockCustomers = [
    { id: "c1", name: "Jane Smith", email: "jane@example.com" },
    { id: "c2", name: "Carlos Slim", email: "carlos@slim.mx" },
  ];
  mockComments = [
    { id: "cm1", ticketId: "t1", text: "Customer service standard response", createdAt: new Date("2026-07-20T09:00:00Z") },
  ];
  mockTickets = [
    {
      id: "t1",
      title: "Unable to complete transaction",
      description: "Getting a 500 on submit",
      customerId: "c1",
      status: "open",
      priority: "high",
      createdAt: new Date("2026-07-20T08:00:00Z"),
      updatedAt: new Date("2026-07-20T08:00:00Z"),
    },
    {
      id: "t2",
      title: "Docs missing link",
      description: "Typo in footer link",
      customerId: "c2",
      status: "resolved",
      priority: "low",
      createdAt: new Date("2026-07-19T08:00:00Z"),
      updatedAt: new Date("2026-07-19T08:00:00Z"),
    },
  ];
});

// Mock Drizzle ORM to intercept DB calls in our API routes during unit tests
vi.mock("@/lib/db", () => {
  return {
    db: {
      select: vi.fn().mockImplementation(() => {
        return {
          from: vi.fn().mockImplementation(() => {
            return {
              leftJoin: vi.fn().mockImplementation(() => {
                return {
                  where: vi.fn().mockImplementation((conditions) => {
                    return {
                      orderBy: vi.fn().mockImplementation(() => {
                        return mockTickets.map((t) => {
                          const c = mockCustomers.find((cust) => cust.id === t.customerId);
                          return {
                            id: t.id,
                            title: t.title,
                            description: t.description,
                            status: t.status,
                            priority: t.priority,
                            createdAt: t.createdAt,
                            updatedAt: t.updatedAt,
                            customerName: c?.name ?? "Unknown",
                            customerEmail: c?.email ?? "",
                          };
                        });
                      }),
                      limit: vi.fn().mockImplementation((limitVal) => {
                        return mockTickets
                          .filter((t) => t.id === "t1")
                          .map((t) => {
                            const c = mockCustomers.find((cust) => cust.id === t.customerId);
                            return {
                              id: t.id,
                              title: t.title,
                              description: t.description,
                              status: t.status,
                              priority: t.priority,
                              createdAt: t.createdAt,
                              updatedAt: t.updatedAt,
                              customerName: c?.name,
                              customerEmail: c?.email,
                            };
                          });
                      }),
                    };
                  }),
                  limit: vi.fn().mockImplementation((limitVal) => {
                    return mockTickets
                      .filter((t) => t.id === "t1")
                      .map((t) => {
                        const c = mockCustomers.find((cust) => cust.id === t.customerId);
                        return {
                          id: t.id,
                          title: t.title,
                          description: t.description,
                          status: t.status,
                          priority: t.priority,
                          createdAt: t.createdAt,
                          updatedAt: t.updatedAt,
                          customerName: c?.name,
                          customerEmail: c?.email,
                        };
                      });
                  }),
                };
              }),
              where: vi.fn().mockImplementation(() => {
                return {
                  orderBy: vi.fn().mockImplementation(() => {
                    // This returns mockComments for GET /api/tickets/[id] (comments select)
                    return mockComments;
                  }),
                  limit: vi.fn().mockImplementation(() => {
                    // Satisfy the ticket existence check in the PATCH handler
                    return [{ id: "t1" }];
                  }),
                };
              }),
              limit: vi.fn().mockImplementation(() => {
                return [{ id: "t1" }];
              }),
            };
          }),
        };
      }),
      insert: vi.fn().mockImplementation((table) => {
        return {
          values: vi.fn().mockImplementation((values) => {
            return {
              onConflictDoNothing: vi.fn(),
              returning: vi.fn().mockImplementation(() => {
                const isCustomer = values.email !== undefined;
                if (isCustomer) {
                  const newCust = { id: `c${mockCustomers.length + 1}`, ...values };
                  mockCustomers.push(newCust);
                  return [newCust];
                } else {
                  const newTicket = {
                    id: `t${mockTickets.length + 1}`,
                    status: "open",
                    createdAt: new Date(),
                    updatedAt: new Date(),
                    ...values,
                  };
                  mockTickets.push(newTicket);
                  return [newTicket];
                }
              }),
            };
          }),
        };
      }),
      update: vi.fn().mockImplementation((table) => {
        return {
          set: vi.fn().mockImplementation((setValues) => {
            return {
              where: vi.fn().mockImplementation((whereCondition) => {
                return {
                  returning: vi.fn().mockImplementation(() => {
                    const ticket = mockTickets.find((t) => t.id === "t1");
                    if (ticket) {
                      if (setValues.status) ticket.status = setValues.status;
                      if (setValues.description) ticket.description = setValues.description;
                      ticket.updatedAt = new Date();
                    }
                    return [ticket];
                  }),
                };
              }),
            };
          }),
        };
      }),
    },
  };
});

describe("Tickets Backend API Route Handlers", () => {
  describe("GET /api/tickets", () => {
    it("successfully retrieves and lists all tickets with relational joins", async () => {
      const req = new NextRequest("http://localhost:3000/api/tickets");
      const res = await getTickets(req);
      expect(res.status).toBe(200);

      const data = await res.json();
      expect(data).toHaveLength(2);
      expect(data[0].id).toBe("t1");
      expect(data[0].customerName).toBe("Jane Smith");
      expect(data[0].customerEmail).toBe("jane@example.com");
    });
  });

  describe("POST /api/tickets", () => {
    it("successfully creates a new customer and a new ticket, returning 201", async () => {
      const req = new NextRequest("http://localhost:3000/api/tickets", {
        method: "POST",
        body: JSON.stringify({
          title: "New checkout issue",
          description: "Stripe modal loads blank",
          customerName: "Carlos Slim",
          customerEmail: "carlos@slim.mx",
          priority: "high",
        }),
      });

      const res = await createTicket(req);
      expect(res.status).toBe(201);

      const data = await res.json();
      expect(data.id).toBeDefined();
      expect(data.status).toBe("open");
      expect(data.title).toBe("New checkout issue");
    });

    it("rejects invalid emails and returns 400 bad request", async () => {
      const req = new NextRequest("http://localhost:3000/api/tickets", {
        method: "POST",
        body: JSON.stringify({
          title: "Wrong email ticket",
          description: "Missing valid email format",
          customerName: "Rob",
          customerEmail: "not-an-email",
          priority: "low",
        }),
      });

      const res = await createTicket(req);
      expect(res.status).toBe(400);

      const data = await res.json();
      expect(data.error).toBe("Validation failed");
      expect(data.details.customerEmail).toBeDefined();
    });
  });

  describe("GET /api/tickets/[id]", () => {
    it("successfully retrieves detailed information for a single ticket along with child comments", async () => {
      const params = Promise.resolve({ id: "t1" });
      const req = new NextRequest("http://localhost:3000/api/tickets/t1");
      const res = await getTicket(req, { params });
      expect(res.status).toBe(200);

      const data = await res.json();
      expect(data.id).toBe("t1");
      expect(data.title).toBe("Unable to complete transaction");
      expect(data.comments).toHaveLength(1);
      expect(data.comments[0].text).toBe("Customer service standard response");
    });
  });

  describe("PATCH /api/tickets/[id]", () => {
    it("successfully patches the ticket status and sets a new update timestamp", async () => {
      const params = Promise.resolve({ id: "t1" });
      const req = new NextRequest("http://localhost:3000/api/tickets/t1", {
        method: "PATCH",
        body: JSON.stringify({ status: "in_progress" }),
      });

      const res = await updateTicket(req, { params });
      expect(res.status).toBe(200);

      const data = await res.json();
      expect(data.status).toBe("in_progress");
      expect(mockTickets.find((t) => t.id === "t1")?.status).toBe("in_progress");
    });

    it("rejects PATCH updates with invalid ticket status values", async () => {
      const params = Promise.resolve({ id: "t1" });
      const req = new NextRequest("http://localhost:3000/api/tickets/t1", {
        method: "PATCH",
        body: JSON.stringify({ status: "closed" }),
      });

      const res = await updateTicket(req, { params });
      expect(res.status).toBe(400);

      const data = await res.json();
      expect(data.error).toBe("Validation failed");
    });
  });

  describe("POST /api/tickets/[id]/comments", () => {
    it("successfully creates a new comment on a ticket and returns 201", async () => {
      // Import the dynamic route dynamically to isolate mocks
      const { POST: createComment } = await import("@/app/api/tickets/[id]/comments/route");
      const params = Promise.resolve({ id: "t1" });
      const req = new NextRequest("http://localhost:3000/api/tickets/t1/comments", {
        method: "POST",
        body: JSON.stringify({ text: "Resolved with customer over email" }),
      });

      const res = await createComment(req, { params });
      expect(res.status).toBe(201);

      const data = await res.json();
      expect(data.id).toBeDefined();
      expect(data.text).toBe("Resolved with customer over email");
    });

    it("rejects comments with empty text and returns 400 validation error", async () => {
      const { POST: createComment } = await import("@/app/api/tickets/[id]/comments/route");
      const params = Promise.resolve({ id: "t1" });
      const req = new NextRequest("http://localhost:3000/api/tickets/t1/comments", {
        method: "POST",
        body: JSON.stringify({ text: "" }),
      });

      const res = await createComment(req, { params });
      expect(res.status).toBe(400);

      const data = await res.json();
      expect(data.error).toBe("Validation failed");
    });
  });
});
