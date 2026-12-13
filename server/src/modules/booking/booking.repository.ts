import { PoolClient } from "pg";
import { pool } from "../../config/db";
import { BookingStatus } from "./booking.types";

export interface BookingRow {
  id: number;
  event_id: number;
  attendee_id: number;
  tickets_booked: number;
  total_price: string;
  status: BookingStatus;
  created_at: Date;
  updated_at: Date;
}

export interface BookingWithEvent {
  id: number;
  event: { id: number; title: string; date: Date; location: string };
  tickets_booked: number;
  total_price: string;
  status: BookingStatus;
  created_at: Date;
}

export const insertBooking = async (
  client: PoolClient,
  eventId: number,
  attendeeId: number,
  ticketsBooked: number,
  eventPrice: string,
): Promise<BookingRow> => {
  // total_price হিসাব database-এই হয়, তাই decimal ভুল হয় না
  const result = await client.query<BookingRow>(
    `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
     VALUES ($1, $2, $3, ROUND($4::numeric * $3::int, 2), 'confirmed')
     RETURNING *`,
    [eventId, attendeeId, ticketsBooked, eventPrice],
  );
  return result.rows[0];
};

export const decrementSeats = async (
  client: PoolClient,
  eventId: number,
  tickets: number,
): Promise<void> => {
  await client.query(
    "UPDATE events SET available_seats = available_seats - $1 WHERE id = $2",
    [tickets, eventId],
  );
};

export const incrementSeats = async (
  client: PoolClient,
  eventId: number,
  tickets: number,
): Promise<void> => {
  await client.query(
    "UPDATE events SET available_seats = available_seats + $1 WHERE id = $2",
    [tickets, eventId],
  );
};

export const findByAttendee = async (
  attendeeId: number,
): Promise<BookingWithEvent[]> => {
  const result = await pool.query<
    BookingRow & {
      event_title: string;
      event_date: Date;
      event_location: string;
    }
  >(
    `SELECT b.*, e.title AS event_title, e.date AS event_date, e.location AS event_location
     FROM bookings b
     JOIN events e ON e.id = b.event_id
     WHERE b.attendee_id = $1
     ORDER BY b.created_at DESC, b.id DESC`,
    [attendeeId],
  );

  return result.rows.map((row) => ({
    id: row.id,
    event: {
      id: row.event_id,
      title: row.event_title,
      date: row.event_date,
      location: row.event_location,
    },
    tickets_booked: row.tickets_booked,
    total_price: row.total_price,
    status: row.status,
    created_at: row.created_at,
  }));
};

export const findById = async (
  client: PoolClient,
  id: number,
): Promise<BookingRow | null> => {
  const result = await client.query<BookingRow>(
    "SELECT * FROM bookings WHERE id = $1",
    [id],
  );
  return result.rows[0] ?? null;
};

export const findByIdForUpdate = async (
  client: PoolClient,
  id: number,
): Promise<BookingRow | null> => {
  const result = await client.query<BookingRow>(
    "SELECT * FROM bookings WHERE id = $1 FOR UPDATE",
    [id],
  );
  return result.rows[0] ?? null;
};

export const markCancelled = async (
  client: PoolClient,
  id: number,
): Promise<BookingRow> => {
  const result = await client.query<BookingRow>(
    "UPDATE bookings SET status = 'cancelled' WHERE id = $1 RETURNING *",
    [id],
  );
  return result.rows[0];
};
