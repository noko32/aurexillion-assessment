export interface Comment {
  id: string;
  ticketId: string;
  text: string;
  createdAt: string;
}

export interface Ticket {
  id: string;
  title: string;
  description: string;
  customerName: string;
  customerEmail: string;
  status: "open" | "in_progress" | "resolved";
  priority: "low" | "medium" | "high";
  createdAt: string;
  updatedAt: string;
  comments?: Comment[];
}

export type TicketStatus = Ticket["status"];
export type TicketPriority = Ticket["priority"];
