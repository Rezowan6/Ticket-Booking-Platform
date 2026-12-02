import { Router } from "express";
import { authenticate, authorize } from "../../middleware/auth.middleware";
import { validate } from "../../middleware/validate.middleware";
import { idParamSchema } from "../event/event.schema";
import * as bookingController from "./booking.controller";
import { createBookingSchema } from "./booking.schema";

const router = Router();

router.use(authenticate);
router.use(authorize("organizer", "attendee"));

router.post(
  "/",
  validate({ body: createBookingSchema }),
  bookingController.createBooking,
);
router.get("/", bookingController.getUserBookings);
router.patch(
  "/:id/cancel",
  validate({ params: idParamSchema }),
  bookingController.cancelBooking,
);

export default router;
