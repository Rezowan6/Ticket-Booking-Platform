import { Request, Response } from "express";
import { getAuthUser } from "../../utils/getAuthUser";
import { sendSuccess } from "../../utils/response";
import * as bookingService from "./booking.service";

export const createBooking = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const user = getAuthUser(req);
  const booking = await bookingService.createBooking(req.body, user.id);
  sendSuccess(res, 201, "Tickets booked successfully", booking);
};

export const getUserBookings = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const user = getAuthUser(req);
  const bookings = await bookingService.getUserBookings(user.id);
  sendSuccess(res, 200, "Bookings retrieved successfully", bookings);
};

export const cancelBooking = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const user = getAuthUser(req);
  const booking = await bookingService.cancelBooking(
    Number(req.params.id),
    user.id,
  );
  sendSuccess(res, 200, "Booking cancelled successfully", booking);
};
