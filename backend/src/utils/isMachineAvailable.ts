import { AppDataSource } from "../data-source.js";
import { Booking } from "../models/booking.js";
import { Session } from "../models/session.js";
import { isOverlapping } from "./isOverlapping.js";

export async function isMachineAvailable(
  machineId: number,
  start: Date,
  end: Date,
) {
  const bookingRepo = AppDataSource.getRepository(Booking);
  const sessionRepo = AppDataSource.getRepository(Session);

  const bookings = await bookingRepo.find({
    where: {
      machine: { id: machineId },
    },
  });
  for (const booking of bookings) {
    if (
      isOverlapping(
        start.getTime(),
        end.getTime(),
        booking.startTime.getTime(),
        booking.endTime.getTime(),
      )
    ) {
      return false;
    }
  }

  const sessions = await sessionRepo.find({
    where: {
      machine: { id: machineId },
    },
  });

  for (const session of sessions) {
    const sessionStart = session.date.getTime();
    const sessionEnd = sessionStart + session.durationMinutes * 60 * 1000;

    if (
      isOverlapping(start.getTime(), end.getTime(), sessionStart, sessionEnd)
    ) {
      return false;
    }
  }

  return true;
}
