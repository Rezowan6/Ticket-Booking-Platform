import { PoolClient } from "pg";
import { pool } from "../../config/db";
import { CreateEventInput, UpdateEventInput } from "./event.schema";

export interface EventRow {
  id: number;
  title: string;
  description: string;
  category: string;
  date: Date;
  location: string;
  total_seats: number;
  available_seats: number;
  price: string;
  organizer_id: number;
  created_at: Date;
  updated_at: Date;
}

export interface EventWithOrganizer extends EventRow {
  organizer: { id: number; name: string; email: string };
}

const UPDATABLE_FIELDS = [
  "title",
  "description",
  "category",
  "date",
  "location",
  "total_seats",
  "price",
] as const;

export const createEvent = async (
  input: CreateEventInput,
  organizerId: number,
): Promise<EventRow> => {
  const result = await pool.query<EventRow>(
    `INSERT INTO events
       (title, description, category, date, location, total_seats, available_seats, price, organizer_id)
     VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
     RETURNING *`,
    [
      input.title,
      input.description,
      input.category,
      input.date,
      input.location,
      input.total_seats,
      input.price,
      organizerId,
    ],
  );
  return result.rows[0];
};

export const findAll = async (search?: string): Promise<EventRow[]> => {
  if (search) {
    const escaped = search.replace(/[\\%_]/g, "\\$&");
    const result = await pool.query<EventRow>(
      `SELECT * FROM events
       WHERE title ILIKE $1 OR description ILIKE $1
       ORDER BY created_at DESC, id DESC`,
      [`%${escaped}%`],
    );
    return result.rows;
  }
  const result = await pool.query<EventRow>(
    "SELECT * FROM events ORDER BY created_at DESC, id DESC",
  );
  return result.rows;
};

export const findById = async (id: number): Promise<EventRow | null> => {
  const result = await pool.query<EventRow>(
    "SELECT * FROM events WHERE id = $1",
    [id],
  );
  return result.rows[0] ?? null;
};

export const findByIdWithOrganizer = async (
  id: number,
): Promise<EventWithOrganizer | null> => {
  const result = await pool.query<
    EventRow & { organizer_name: string; organizer_email: string }
  >(
    `SELECT e.*, u.name AS organizer_name, u.email AS organizer_email
     FROM events e
     JOIN users u ON u.id = e.organizer_id
     WHERE e.id = $1`,
    [id],
  );
  const row = result.rows[0];
  if (!row) return null;

  const { organizer_name, organizer_email, ...event } = row;
  return {
    ...event,
    organizer: {
      id: event.organizer_id,
      name: organizer_name,
      email: organizer_email,
    },
  };
};

// Transaction-এর ভেতরে row lock করে event আনে
export const findByIdForUpdate = async (
  client: PoolClient,
  id: number,
): Promise<EventRow | null> => {
  const result = await client.query<EventRow>(
    "SELECT * FROM events WHERE id = $1 FOR UPDATE",
    [id],
  );
  return result.rows[0] ?? null;
};

export const countConfirmedTickets = async (
  client: PoolClient,
  eventId: number,
): Promise<number> => {
  const result = await client.query<{ sold: number }>(
    `SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold
     FROM bookings WHERE event_id = $1 AND status = 'confirmed'`,
    [eventId],
  );
  return result.rows[0].sold;
};

export const hasConfirmedBookings = async (
  client: PoolClient,
  eventId: number,
): Promise<boolean> => {
  const result = await client.query(
    "SELECT 1 FROM bookings WHERE event_id = $1 AND status = 'confirmed' LIMIT 1",
    [eventId],
  );
  return result.rows.length > 0;
};

export const updateEvent = async (
  client: PoolClient,
  id: number,
  input: UpdateEventInput,
  availableSeats?: number,
): Promise<EventRow> => {
  const sets: string[] = [];
  const values: unknown[] = [];

  // column নাম শুধু UPDATABLE_FIELDS whitelist থেকে আসে, মান সবসময় $n
  for (const field of UPDATABLE_FIELDS) {
    const value = input[field];
    if (value !== undefined) {
      values.push(value);
      sets.push(`${field} = $${values.length}`);
    }
  }
  if (availableSeats !== undefined) {
    values.push(availableSeats);
    sets.push(`available_seats = $${values.length}`);
  }

  values.push(id);
  const result = await client.query<EventRow>(
    `UPDATE events SET ${sets.join(", ")} WHERE id = $${values.length} RETURNING *`,
    values,
  );
  return result.rows[0];
};

export const deleteEvent = async (
  client: PoolClient,
  id: number,
): Promise<void> => {
  await client.query("DELETE FROM events WHERE id = $1", [id]);
};
