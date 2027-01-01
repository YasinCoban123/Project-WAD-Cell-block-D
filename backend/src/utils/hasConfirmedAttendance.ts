import { LessThan } from "typeorm";
import { AppDataSource } from "../data-source.js";
import { Attendance } from "../models/attendance.js";

export async function hasConfirmedAttendance(
  userId: number,
  machineId: number,
) {
  const attendanceRepo = AppDataSource.getRepository(Attendance);

  const attendance = await attendanceRepo.findOne({
    where: {
      user: { id: userId },
      session: {
        machine: { id: machineId },
        date: LessThan(new Date()),
      },
      confirmed: true,
    },
  });

  return attendance !== null;
}
