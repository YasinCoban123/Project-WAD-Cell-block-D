import { Router } from "express";
import type { Request, Response } from "express";
import { AppDataSource } from "../data-source.js";
import { Machine } from "../models/machine.js";
import { Session } from "../models/session.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { validateId } from "../middleware/validateId.js";
import { isOverlapping } from "../utils/isOverlapping.js";
import { hasConfirmedAttendance } from "../utils/hasConfirmedAttendance.js";
import { Attendance } from "../models/attendance.js";
import { requireSessionLeader } from "../middleware/requireSessionLeader.js";

const router = Router();

const MAX_PARTICIPANTS = 20;

router.get(
  "/machines/:id/sessions",
  validateId,
  async (req: Request, res: Response) => {
    const machineId = Number(req.params.id);
    const repo = AppDataSource.getRepository(Session);

    const sessions = await repo.find({
      where: {
        machine: { id: machineId },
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
  },
);

router.post(
  "/machines/:id/sessions",
  requireAuth,
  validateId,
  async (req: Request, res: Response) => {
    const machineId = Number(req.params.id);
    const user = res.locals.user;
    const date = req.body?.date;
    const durationMinutes = req.body?.durationMinutes;

    const machineRepo = AppDataSource.getRepository(Machine);

    const machine = await machineRepo.findOneBy({ id: machineId });

    if (!machine) {
      return res.status(404).json({ error: "Machine not found." });
    }
    if (typeof date !== "string" || Number.isNaN(Date.parse(date))) {
      return res.status(400).json({ error: "Invalid session date." });
    }
    const sessionDate = new Date(date);

    if (sessionDate <= new Date()) {
      return res.status(400).json({ error: "Session must be in the future." });
    }
    if (!Number.isSafeInteger(durationMinutes) || durationMinutes < 1) {
      return res.status(400).json({ error: "Invalid session duration." });
    }
    if (user.role !== "admin") {
      const attended = await hasConfirmedAttendance(user.id, machineId);

      if (!attended) {
        return res.status(403).json({
          error: "You must have confirmed attendance for this machine.",
        });
      }
    }
    const sessionRepo = AppDataSource.getRepository(Session);

    const existingSessions = await sessionRepo.find({
      where: {
        machine: { id: machineId },
      },
    });

    const newStart = sessionDate.getTime();
    const newEnd = newStart + durationMinutes * 60 * 1000;

    for (const session of existingSessions) {
      const existingStart = session.date.getTime();
      const existingEnd = existingStart + session.durationMinutes * 60 * 1000;

      if (isOverlapping(newStart, newEnd, existingStart, existingEnd)) {
        return res.status(409).json({
          error: "This machine already has a session during that time.",
        });
      }
    }

    const session = sessionRepo.create({
      machine: machine,
      leader: { id: user.id },
      date: sessionDate,
      durationMinutes: durationMinutes,
    });
    const savedSession = await sessionRepo.save(session);

    return res.status(201).json(savedSession);
  },
);

router.post(
  "/sessions/:id/attendance",
  requireAuth,
  validateId,
  async (req: Request, res: Response) => {
    const sessionId = Number(req.params.id);
    const userId = res.locals.user.id;
    const sessionRepo = AppDataSource.getRepository(Session);
    // const session = await sessionRepo.findOneBy({ id: sessionId });

    const session = await sessionRepo.findOne({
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

    const attendanceRepo = AppDataSource.getRepository(Attendance);

    const existingAttendance = await attendanceRepo.findOneBy({
      user: { id: userId },
      session: { id: sessionId },
    });
    if (existingAttendance) {
      return res.status(409).json({
        error: "You are already registered for this session.",
      });
    }

    const participantCount = await attendanceRepo.countBy({
      session: { id: sessionId },
    });

    if (participantCount >= MAX_PARTICIPANTS) {
      return res.status(409).json({
        error: "This session is full.",
      });
    }

    const attendance = attendanceRepo.create({
      user: { id: userId },
      session: { id: sessionId },
      confirmed: false,
    });
    const savedAttendance = await attendanceRepo.save(attendance);

    return res.status(201).json(savedAttendance);
  },
);

router.get(
  "/sessions/:id/attendance",
  requireAuth,
  validateId,
  requireSessionLeader,
  async (req: Request, res: Response) => {
    const sessionId = res.locals.session.id;
    const attendanceRepo = AppDataSource.getRepository(Attendance);

    const participants = await attendanceRepo.find({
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
  },
);

router.patch(
  "/sessions/:id/attendance/:attendanceId",
  requireAuth,
  validateId,
  requireSessionLeader,
  async (req: Request, res: Response) => {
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
    const attendanceRepo = AppDataSource.getRepository(Attendance);

    const attendance = await attendanceRepo.findOneBy({
      id: attendanceId,
      session: { id: session.id },
    });

    if (!attendance) {
      return res.status(404).json({
        error: "Attendance record not found.",
      });
    }
    attendance.confirmed = true;

    const savedAttendance = await attendanceRepo.save(attendance);

    return res.status(200).json(savedAttendance);
  },
);

router.get(
  "/machines/:id/my-attendance",
  requireAuth,
  validateId,
  async (req: Request, res: Response) => {
    const machineId = Number(req.params.id);
    const userId = res.locals.user.id;

    const attendanceRepo = AppDataSource.getRepository(Attendance);
    const attendances = await attendanceRepo.find({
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
  },
);

export default router;
