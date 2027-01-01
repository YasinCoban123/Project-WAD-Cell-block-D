import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { validateId } from "../middleware/validateId.js";
import { requireMachine } from "../middleware/requireMachine.js";
import {
  getMachineBookings,
  createBooking,
} from "../controllers/api/booking.controller.js";

const router = Router();

router.get(
  "/machines/:id/bookings",
  requireAuth,
  validateId,
  requireMachine,
  getMachineBookings,
);

router.post(
  "/machines/:id/bookings",
  requireAuth,
  validateId,
  requireMachine,
  createBooking,
);

export default router;
