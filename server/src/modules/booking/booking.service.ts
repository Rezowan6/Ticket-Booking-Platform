import { withTransaction } from "../../config/db";
import { AppError } from "../../utils/AppError";
import * as eventRepository from "../event/event.repository";
import * as bookingRepository from "./booking.repository";
import { CreateBookingInput } from "./booking.schema";

export const createBooking = (
  input: CreateBookingInput,
  attendeeId: number,
): Promise<bookingRepository.BookingRow> =>
  withTransaction(async (client) => {
    // row lock: একসাথে অনেকে book করলেও এক এক করে চলবে, overselling হবে না
    const event = await eventRepository.findByIdForUpdate(
      client,
      input.event_id,
    );
    if (!event) {
      throw new AppError(404, "Event not found");
    }

    if (event.organizer_id === attendeeId) {
      throw new AppError(
        403,
        "Organizers cannot book tickets for their own events",
      );
    }

    if (event.date.getTime() < Date.now()) {
      throw new AppError(400, "This event has already passed");
    }

    if (event.available_seats < input.tickets_booked) {
      throw new AppError(400, "Insufficient available seats for this event");
    }

    const booking = await bookingRepository.insertBooking(
      client,
      event.id,
      attendeeId,
      input.tickets_booked,
      event.price,
    );
    await bookingRepository.decrementSeats(
      client,
      event.id,
      input.tickets_booked,
    );

    return booking;
  });

export const getUserBookings = (
  attendeeId: number,
): Promise<bookingRepository.BookingWithEvent[]> =>
  bookingRepository.findByAttendee(attendeeId);

export const cancelBooking = (
  bookingId: number,
  userId: number,
): Promise<bookingRepository.BookingRow> =>
  withTransaction(async (client) => {
    const initial = await bookingRepository.findById(client, bookingId);
    if (!initial) {
      throw new AppError(404, "Booking not found");
    }
    if (initial.attendee_id !== userId) {
      throw new AppError(403, "You can only cancel your own bookings");
    }

    // আগে event lock, পরে booking lock (সবসময় এই ক্রম, deadlock এড়াতে)
    const event = await eventRepository.findByIdForUpdate(
      client,
      initial.event_id,
    );
    const booking = await bookingRepository.findByIdForUpdate(
      client,
      bookingId,
    );
    if (!event || !booking) {
      throw new AppError(404, "Booking not found");
    }

    if (booking.status === "cancelled") {
      throw new AppError(409, "Booking is already cancelled");
    }

    if (event.date.getTime() < Date.now()) {
      throw new AppError(
        400,
        "Cannot cancel a booking after the event has started",
      );
    }

    const cancelled = await bookingRepository.markCancelled(client, bookingId);
    await bookingRepository.incrementSeats(
      client,
      event.id,
      booking.tickets_booked,
    );

    return cancelled;
  });
