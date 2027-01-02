import type { Request, Response } from "express";
import { AppDataSource } from "../../data-source.js";
import { Booking } from "../../models/booking.js";
import { hasConfirmedAttendance } from "../../utils/hasConfirmedAttendance.js";
import { isMachineAvailable } from "../../utils/isMachineAvailable.js";
import type { CreateBookingDto } from "../../dtos/createBookingDto.js";
import { validateCreateBooking } from "../../dtos/createBookingDto.js";
import { toBookingResponse } from "../../dtos/bookingResponseDto.js";

const bookingRepository = AppDataSource.getRepository(Booking);

export async function getMachineBookings(req: Request, res: Response) {
  const machine = res.locals.machine;

  const bookings = await bookingRepository.find({
    where: {
      machine: { id: machine.id },
    },
  });

  return res.json(bookings.map(toBookingResponse));
}

export async function createBooking(req: Request, res: Response) {
  const machine = res.locals.machine;
  const userId = res.locals.user.id;

  const validation = validateCreateBooking(req.body);

  if (!validation.isValid) {
    return res.status(400).json({
      error: validation.errors[0],
    });
  }

  const dto: CreateBookingDto = req.body;

  const start = new Date(dto.startTime);
  const end = new Date(dto.endTime);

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

  const available = await isMachineAvailable(machine.id, start, end);

  if (!available) {
    return res.status(409).json({
      error: "This machine is unavailable during that time.",
    });
  }

  const booking = bookingRepository.create({
    machine: { id: machine.id },
    user: { id: userId },
    startTime: start,
    endTime: end,
  });

  const savedBooking = await bookingRepository.save(booking);

  return res.status(201).json(toBookingResponse(savedBooking));
}
