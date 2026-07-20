import { db } from "./db";
import { customers, tickets, comments } from "./schema";

const seedCustomers = [
  { name: "Jane Smith", email: "jane.smith@stripe-enterprise.com" },
  { name: "Carlos Rodriguez", email: "carlos.r@dev-systems.io" },
  { name: "Alex Mercer", email: "alex.mercer@gmail.com" },
  { name: "Priya Patel", email: "priya.patel@cloudops.co" },
  { name: "Marcus Johnson", email: "marcus.j@fintech-global.com" },
];

const seedTickets = [
  {
    title: "Unable to process subscription payment",
    description:
      "Getting a generic 500 error when clicking submit on the checkout form with our corporate Visa card. We need this resolved ASAP as our billing period ends today.",
    customerEmail: "jane.smith@stripe-enterprise.com",
    status: "open" as const,
    priority: "high" as const,
  },
  {
    title: "API endpoint returning 404 for registered webhooks",
    description:
      "The POST /v1/webhooks endpoint is suddenly returning 404 for all our configured endpoints. No changes were made on our side in the last 48 hours.",
    customerEmail: "carlos.r@dev-systems.io",
    status: "in_progress" as const,
    priority: "medium" as const,
  },
  {
    title: "Typo in API documentation footer link",
    description:
      "There is a minor typo on your developers portal docs page. The link 'Terms of Servce' is missing an 'i' and points to a dead URL.",
    customerEmail: "alex.mercer@gmail.com",
    status: "resolved" as const,
    priority: "low" as const,
  },
  {
    title: "Dashboard loading time exceeds 30 seconds",
    description:
      "Our analytics dashboard takes over 30 seconds to load when filtering by date range. This started after the most recent platform update last Friday.",
    customerEmail: "priya.patel@cloudops.co",
    status: "open" as const,
    priority: "high" as const,
  },
  {
    title: "Export CSV feature produces empty files",
    description:
      "When exporting transaction reports as CSV, the downloaded file contains only headers with no data rows. This affects all report types.",
    customerEmail: "marcus.j@fintech-global.com",
    status: "in_progress" as const,
    priority: "medium" as const,
  },
  {
    title: "Request access to sandbox environment",
    description:
      "We need sandbox API keys for our QA team to begin integration testing. Our production go-live is scheduled for next month.",
    customerEmail: "priya.patel@cloudops.co",
    status: "open" as const,
    priority: "low" as const,
  },
  {
    title: "Two-factor authentication not sending SMS codes",
    description:
      "Multiple team members report not receiving SMS verification codes when logging in. Email-based 2FA works fine. Carrier is Verizon.",
    customerEmail: "jane.smith@stripe-enterprise.com",
    status: "open" as const,
    priority: "medium" as const,
  },
  {
    title: "Incorrect timezone in automated email reports",
    description:
      "Our daily summary emails show timestamps in UTC instead of our configured timezone (America/Chicago). This was working correctly until two weeks ago.",
    customerEmail: "carlos.r@dev-systems.io",
    status: "resolved" as const,
    priority: "low" as const,
  },
];

export async function seed() {
  console.log("Seeding database...");

  const insertedCustomers = await db
    .insert(customers)
    .values(seedCustomers)
    .onConflictDoNothing({ target: customers.email })
    .returning();

  const customerMap = new Map<string, string>();
  const allCustomers =
    insertedCustomers.length > 0
      ? insertedCustomers
      : await db.select().from(customers);

  for (const c of allCustomers) {
    customerMap.set(c.email, c.id);
  }

  // Check if we already have tickets in the database to guarantee idempotent seeding
  const existingTickets = await db.select().from(tickets).limit(1);
  if (existingTickets.length > 0) {
    console.log("Database already has tickets. Skipping ticket seeding.");
    return;
  }

  const ticketValues = seedTickets.map((t) => ({
    title: t.title,
    description: t.description,
    customerId: customerMap.get(t.customerEmail)!,
    status: t.status,
    priority: t.priority,
  }));

  const insertedTickets = await db.insert(tickets).values(ticketValues).returning();

  // Seed a couple of interesting comments on the first ticket to show functionality
  if (insertedTickets.length > 0) {
    const firstTicketId = insertedTickets[0].id;
    await db.insert(comments).values([
      {
        ticketId: firstTicketId,
        text: "Contacted corporate Visa billing department. They confirmed our Stripe integration is throwing an invalid card code.",
      },
      {
        ticketId: firstTicketId,
        text: "Client updated. We are moving this into progress while we patch the checkout webhook listener.",
      },
    ]);
  }

  console.log(
    `Seeded ${allCustomers.length} customers, ${ticketValues.length} tickets, and initial support notes.`
  );
}
