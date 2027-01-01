import { Router } from "express";
import type { Request, Response } from "express";
import { AppDataSource } from "../data-source.js";
import { Booking } from "../models/booking.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { validateId } from "../middleware/validateId.js";
import { hasConfirmedAttendance } from "../utils/hasConfirmedAttendance.js";
import { requireMachine } from "../middleware/requireMachine.js";
import { isMachineAvailable } from "../utils/isMachineAvailable.js";

const router = Router();

router.get(
  "/machines/:id/bookings",
  requireAuth,
  validateId,
  requireMachine,
  async (req: Request, res: Response) => {
    const machine = res.locals.machine;
    const bookingRepo = AppDataSource.getRepository(Booking);

    const bookings = await bookingRepo.find({
      where: {
        machine: { id: machine.id },
      },
    });

    return res.json(bookings);
  },
);

router.post(
  "/machines/:id/bookings",
  requireAuth,
  validateId,
  requireMachine,
  async (req: Request, res: Response) => {
    const machine = res.locals.machine;
    const userId = res.locals.user.id;
    const startTime = req.body?.startTime;
    const endTime = req.body?.endTime;

    if (machine.status === "Out of service") {
      return res.status(409).json({
        error: "This machine is out of service.",
      });
    }
    const attended = await hasConfirmedAttendance(userId, machine.id);
    if (!attended) {
      return res.status(403).json({
        error: "You must have confirmed attendance for this machine.",
      });
    }
    if (typeof startTime !== "string" || Number.isNaN(Date.parse(startTime))) {
      return res.status(400).json({ error: "Invalid start time." });
    }

    if (typeof endTime !== "string" || Number.isNaN(Date.parse(endTime))) {
      return res.status(400).json({ error: "Invalid end time." });
    }

    const start = new Date(startTime);
    const end = new Date(endTime);

    if (start <= new Date()) {
      return res.status(400).json({
        error: "Booking must be in the future.",
      });
    }

    if (end <= start) {
      return res.status(400).json({
        error: "End time must be after start time.",
      });
    }

    const available = await isMachineAvailable(machine.id, start, end);

    if (!available) {
      return res.status(409).json({
        error: "This machine is unavailable during that time.",
      });
    }

    const bookingRepo = AppDataSource.getRepository(Booking);

    const booking = bookingRepo.create({
      machine: { id: machine.id },
      user: { id: userId },
      startTime: start,
      endTime: end,
    });

    const savedBooking = await bookingRepo.save(booking);

    return res.status(201).json(savedBooking);
  },
);

export default router;
