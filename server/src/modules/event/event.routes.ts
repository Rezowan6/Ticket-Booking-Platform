import { Router } from "express";
import { authenticate, authorize } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate.middleware";
import * as eventController from "./event.controller";
import { ensureEventOwner } from "./event.middleware";
import {
  createEventSchema,
  idParamSchema,
  searchQuerySchema,
  updateEventSchema,
} from "./event.schema";

const router = Router();

router.get(
  "/",
  validate({ query: searchQuerySchema }),
  eventController.getAllEvents,
);
router.get(
  "/:id",
  validate({ params: idParamSchema }),
  eventController.getEventById,
);

router.post(
  "/",
  authenticate,
  authorize("organizer"),
  validate({ body: createEventSchema }),
  eventController.createEvent,
);

router.patch(
  "/:id",
  authenticate,
  validate({ params: idParamSchema }),
  ensureEventOwner,
  validate({ body: updateEventSchema }),
  eventController.updateEvent,
);

router.delete(
  "/:id",
  authenticate,
  validate({ params: idParamSchema }),
  ensureEventOwner,
  eventController.deleteEvent,
);

export default router;
