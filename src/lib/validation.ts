import { z } from "zod";

export const createTicketSchema = z.object({
  title: z.string().min(1, "Title is required").max(200, "Title must be under 200 characters"),
  description: z.string().min(1, "Description is required"),
  customerName: z.string().min(1, "Customer name is required"),
  customerEmail: z
    .string()
    .min(1, "Customer email is required")
    .email("Please enter a valid email address"),
  priority: z.enum(["low", "medium", "high"], {
    message: "Priority must be low, medium, or high",
  }),
});

export const updateTicketSchema = z.object({
  status: z
    .enum(["open", "in_progress", "resolved"], {
      message: "Status must be open, in_progress, or resolved",
    })
    .optional(),
  description: z.string().min(1, "Description cannot be empty").optional(),
}).refine((data) => data.status !== undefined || data.description !== undefined, {
  message: "At least one field (status or description) must be provided",
});

export const createCommentSchema = z.object({
  text: z.string().min(1, "Comment text is required").max(1000, "Comment cannot exceed 1000 characters"),
});

export type CreateTicketInput = z.infer<typeof createTicketSchema>;
export type UpdateTicketInput = z.infer<typeof updateTicketSchema>;
export type CreateCommentInput = z.infer<typeof createCommentSchema>;
