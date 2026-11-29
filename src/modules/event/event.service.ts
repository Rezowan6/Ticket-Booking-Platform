import { withTransaction } from "../../config/db";
import { AppError } from "../../utils/AppError";
import { CreateEventInput, UpdateEventInput } from "./event.schema";
import * as eventRepository from "./event.repository";

export const createEvent = (
  input: CreateEventInput,
  organizerId: number,
): Promise<eventRepository.EventRow> =>
  eventRepository.createEvent(input, organizerId);

export const getAllEvents = (
  search?: string,
): Promise<eventRepository.EventRow[]> => eventRepository.findAll(search);

export const getEventById = async (
  id: number,
): Promise<eventRepository.EventWithOrganizer> => {
  const event = await eventRepository.findByIdWithOrganizer(id);
  if (!event) {
    throw new AppError(404, "Event not found");
  }
  return event;
};

export const updateEvent = (
  id: number,
  input: UpdateEventInput,
): Promise<eventRepository.EventRow> =>
  withTransaction(async (client) => {
    const event = await eventRepository.findByIdForUpdate(client, id);
    if (!event) {
      throw new AppError(404, "Event not found");
    }

    let availableSeats: number | undefined;
    if (input.total_seats !== undefined) {
      const sold = await eventRepository.countConfirmedTickets(client, id);
      availableSeats = input.total_seats - sold;
      if (availableSeats < 0) {
        throw new AppError(
          400,
          "Total seats cannot be lower than the number of tickets already sold",
        );
      }
    }

    return eventRepository.updateEvent(client, id, input, availableSeats);
  });

export const deleteEvent = (id: number): Promise<void> =>
  withTransaction(async (client) => {
    const event = await eventRepository.findByIdForUpdate(client, id);
    if (!event) {
      throw new AppError(404, "Event not found");
    }

    if (await eventRepository.hasConfirmedBookings(client, id)) {
      throw new AppError(
        400,
        "Cannot delete an event that has confirmed bookings",
      );
    }

    await eventRepository.deleteEvent(client, id);
  });
