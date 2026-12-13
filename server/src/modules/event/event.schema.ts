import { z } from "zod";

const hasMaxTwoDecimals = (value: number): boolean =>
  Math.abs(value * 100 - Math.round(value * 100)) < 1e-6;

const baseFields = {
  title: z.string().trim().min(1, "Title is required"),
  description: z.string().trim().min(1, "Description is required"),
  category: z.string().trim().min(1, "Category is required"),
  date: z
    .string()
    .refine(
      (value) => !Number.isNaN(Date.parse(value)),
      "Date must be a valid date",
    ),
  location: z.string().trim().min(1, "Location is required"),
  total_seats: z
    .number()
    .int("Total seats must be an integer")
    .min(1, "Total seats must be greater than 0")
    .max(2147483647, "Total seats is too large"),
  price: z
    .number()
    .min(0, "Price must be 0 or greater")
    .max(99999999.99, "Price is too large")
    .refine(hasMaxTwoDecimals, "Price can have at most 2 decimal places"),
};

export const createEventSchema = z.object(baseFields);

export const updateEventSchema = z
  .object(baseFields)
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });

export const idParamSchema = z.object({
  id: z
    .string()
    .regex(/^[1-9]\d*$/, "Invalid id")
    .refine((value) => Number(value) <= 2147483647, "Invalid id"),
});

export const searchQuerySchema = z.object({
  search: z.string().optional(),
});

export type CreateEventInput = z.infer<typeof createEventSchema>;
export type UpdateEventInput = z.infer<typeof updateEventSchema>;
