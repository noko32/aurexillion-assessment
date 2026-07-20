import { describe, it, expect } from "vitest";
import { createTicketSchema, updateTicketSchema, createCommentSchema } from "@/lib/validation";

describe("createTicketSchema", () => {
  it("rejects a payload missing a title", () => {
    const result = createTicketSchema.safeParse({
      title: "",
      description: "Some description",
      customerName: "Jane",
      customerEmail: "jane@example.com",
      priority: "high",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const flat = result.error.flatten().fieldErrors;
      expect(flat.title).toBeDefined();
    }
  });

  it("rejects a payload with an invalid email", () => {
    const result = createTicketSchema.safeParse({
      title: "Test ticket",
      description: "Some description",
      customerName: "Jane",
      customerEmail: "not-an-email",
      priority: "medium",
    });
    expect(result.success).toBe(false);
    if (!result.success) {
      const flat = result.error.flatten().fieldErrors;
      expect(flat.customerEmail).toBeDefined();
    }
  });

  it("rejects a payload missing a description", () => {
    const result = createTicketSchema.safeParse({
      title: "Test ticket",
      description: "",
      customerName: "Jane",
      customerEmail: "jane@example.com",
      priority: "low",
    });
    expect(result.success).toBe(false);
  });

  it("rejects an invalid priority value", () => {
    const result = createTicketSchema.safeParse({
      title: "Test ticket",
      description: "desc",
      customerName: "Jane",
      customerEmail: "jane@example.com",
      priority: "critical",
    });
    expect(result.success).toBe(false);
  });

  it("accepts a valid complete payload", () => {
    const result = createTicketSchema.safeParse({
      title: "Payment failing",
      description: "The checkout form returns a 500 error",
      customerName: "Jane Smith",
      customerEmail: "jane@stripe.com",
      priority: "high",
    });
    expect(result.success).toBe(true);
  });
});

describe("updateTicketSchema", () => {
  it("rejects a payload with an invalid status", () => {
    const result = updateTicketSchema.safeParse({ status: "closed" });
    expect(result.success).toBe(false);
  });

  it("rejects an empty payload", () => {
    const result = updateTicketSchema.safeParse({});
    expect(result.success).toBe(false);
  });

  it("accepts a valid status update", () => {
    const result = updateTicketSchema.safeParse({ status: "in_progress" });
    expect(result.success).toBe(true);
  });

  it("accepts a valid description update", () => {
    const result = updateTicketSchema.safeParse({
      description: "Updated description",
    });
    expect(result.success).toBe(true);
  });
});

describe("createCommentSchema", () => {
  it("rejects an empty comment text", () => {
    const result = createCommentSchema.safeParse({ text: "" });
    expect(result.success).toBe(false);
  });

  it("rejects comment text exceeding 1000 characters", () => {
    const longText = "a".repeat(1001);
    const result = createCommentSchema.safeParse({ text: longText });
    expect(result.success).toBe(false);
  });

  it("accepts valid comment texts within correct length ranges", () => {
    const result = createCommentSchema.safeParse({ text: "Standard debug verification notes." });
    expect(result.success).toBe(true);
  });
});
