import { RequestHandler } from "express";
import { AppError } from "../../utils/AppError";
import { getAuthUser } from "../../utils/getAuthUser";
import * as eventRepository from "./event.repository";

export const ensureEventOwner: RequestHandler = async (req, _res, next) => {
  const user = getAuthUser(req);
  const event = await eventRepository.findById(Number(req.params.id));

  if (!event) {
    throw new AppError(404, "Event not found");
  }
  if (event.organizer_id !== user.id) {
    throw new AppError(403, "You can only modify your own events");
  }
  next();
};
