import { Request, Response } from "express";
import { getAuthUser } from "../../utils/getAuthUser";
import { sendSuccess } from "../../utils/response";
import * as eventService from "./event.service";

export const createEvent = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const user = getAuthUser(req);
  const event = await eventService.createEvent(req.body, user.id);
  sendSuccess(res, 201, "Event created successfully", event);
};

export const getAllEvents = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const search =
    typeof req.query.search === "string" ? req.query.search.trim() : undefined;
  const events = await eventService.getAllEvents(search);
  sendSuccess(res, 200, "Events retrieved successfully", events);
};

export const getEventById = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const event = await eventService.getEventById(Number(req.params.id));
  sendSuccess(res, 200, "Event retrieved successfully", event);
};

export const updateEvent = async (
  req: Request,
  res: Response,
): Promise<void> => {
  const event = await eventService.updateEvent(Number(req.params.id), req.body);
  sendSuccess(res, 200, "Event updated successfully", event);
};

export const deleteEvent = async (
  req: Request,
  res: Response,
): Promise<void> => {
  await eventService.deleteEvent(Number(req.params.id));
  sendSuccess(res, 200, "Event deleted successfully", null);
};
