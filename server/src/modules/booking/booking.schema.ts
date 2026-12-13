import { z } from "zod";

export const createBookingSchema = z.object({
  event_id: z
    .number()
    .int("Event id must be an integer")
    .min(1, "Invalid event id")
    .max(2147483647, "Invalid event id"),
  tickets_booked: z
    .number()
    .int("Tickets must be an integer")
    .min(1, "Must be at least 1")
    .max(2147483647, "Tickets value is too large"),
});

export type CreateBookingInput = z.infer<typeof createBookingSchema>;
