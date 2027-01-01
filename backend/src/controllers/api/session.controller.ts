import type { Request, Response } from "express";
import { AppDataSource } from "../../data-source.js";
import { Session } from "../../models/session.js";
import { Attendance } from "../../models/attendance.js";
import { hasConfirmedAttendance } from "../../utils/hasConfirmedAttendance.js";
import { isMachineAvailable } from "../../utils/isMachineAvailable.js";

const sessionRepository = AppDataSource.getRepository(Session);
const attendanceRepository = AppDataSource.getRepository(Attendance);
const MAX_PARTICIPANTS = 20;

export async function getMachineSessions(req: Request, res: Response) {
  const machine = res.locals.machine;

  const sessions = await sessionRepository.find({
    where: {
      machine: { id: machine.id },
    },
    relations: { leader: true },
    select: {
      id: true,
      date: true,
      durationMinutes: true,
      leader: { id: true, name: true },
    },
  });
  return res.json(sessions);
}

export async function createSession(req: Request, res: Response) {
  const machine = res.locals.machine;
  const user = res.locals.user;
  const date = req.body?.date;
  const durationMinutes = req.body?.durationMinutes;

  if (machine.status === "Out of service") {
    return res.status(409).json({
      error: "This machine is out of service.",
    });
  }

  if (typeof date !== "string" || Number.isNaN(Date.parse(date))) {
    return res.status(400).json({ error: "Invalid session date." });
  }

  const sessionDate = new Date(date);

  if (sessionDate <= new Date()) {
    return res.status(400).json({
      error: "Session must be in the future.",
    });
  }

  if (!Number.isSafeInteger(durationMinutes) || durationMinutes < 1) {
    return res.status(400).json({
      error: "Invalid session duration.",
    });
  }

  if (user.role !== "admin") {
    const attended = await hasConfirmedAttendance(user.id, machine.id);

    if (!attended) {
      return res.status(403).json({
        error: "You must have confirmed attendance for this machine.",
      });
    }
  }

  const sessionEnd = new Date(
    sessionDate.getTime() + durationMinutes * 60 * 1000,
  );

  const available = await isMachineAvailable(
    machine.id,
    sessionDate,
    sessionEnd,
  );

  if (!available) {
    return res.status(409).json({
      error: "This machine is unavailable during that time.",
    });
  }

  const session = sessionRepository.create({
    machine: { id: machine.id },
    leader: { id: user.id },
    date: sessionDate,
    durationMinutes,
  });

  const savedSession = await sessionRepository.save(session);

  return res.status(201).json(savedSession);
}

export async function registerForSession(req: Request, res: Response) {
  const sessionId = Number(req.params.id);
  const userId = res.locals.user.id;
  const session = await sessionRepository.findOne({
    where: { id: sessionId },
    relations: { leader: true },
    select: {
      id: true,
      date: true,
      leader: { id: true },
    },
  });

  if (!session) {
    return res.status(404).json({ error: "Session not found." });
  }
  if (session.leader.id === userId) {
    return res.status(403).json({
      error: "You cannot join your own session.",
    });
  }
  if (session.date <= new Date()) {
    return res.status(409).json({
      error: "You cannot join a session that has already started.",
    });
  }

  const existingAttendance = await attendanceRepository.findOneBy({
    user: { id: userId },
    session: { id: sessionId },
  });
  if (existingAttendance) {
    return res.status(409).json({
      error: "You are already registered for this session.",
    });
  }

  const participantCount = await attendanceRepository.countBy({
    session: { id: sessionId },
  });

  if (participantCount >= MAX_PARTICIPANTS) {
    return res.status(409).json({
      error: "This session is full.",
    });
  }

  const attendance = attendanceRepository.create({
    user: { id: userId },
    session: { id: sessionId },
    confirmed: false,
  });
  const savedAttendance = await attendanceRepository.save(attendance);

  return res.status(201).json(savedAttendance);
}

export async function getSessionParticipants(req: Request, res: Response) {
  const sessionId = res.locals.session.id;

  const participants = await attendanceRepository.find({
    where: {
      session: { id: sessionId },
    },
    relations: { user: true },
    select: {
      id: true,
      confirmed: true,
      user: { id: true, name: true },
    },
  });

  return res.json(participants);
}

export async function confirmAttendance(req: Request, res: Response) {
  const session = res.locals.session;
  const attendanceId = Number(req.params.attendanceId);
  if (!Number.isSafeInteger(attendanceId) || attendanceId < 1) {
    return res.status(400).json({
      error: "Invalid attendance ID.",
    });
  }
  const sessionEnd =
    session.date.getTime() + session.durationMinutes * 60 * 1000;

  if (Date.now() < sessionEnd) {
    return res.status(409).json({
      error: "You can only confirm attendance after the session has ended.",
    });
  }

  const attendance = await attendanceRepository.findOneBy({
    id: attendanceId,
    session: { id: session.id },
  });

  if (!attendance) {
    return res.status(404).json({
      error: "Attendance record not found.",
    });
  }
  attendance.confirmed = true;

  const savedAttendance = await attendanceRepository.save(attendance);

  return res.status(200).json(savedAttendance);
}

export async function getMyAttendance(req: Request, res: Response) {
  const machineId = Number(req.params.id);
  const userId = res.locals.user.id;

  const attendances = await attendanceRepository.find({
    where: {
      user: { id: userId },
      session: { machine: { id: machineId } },
    },
    relations: { session: true },
    select: {
      id: true,
      confirmed: true,
      session: { id: true },
    },
  });

  return res.json(attendances);
}
