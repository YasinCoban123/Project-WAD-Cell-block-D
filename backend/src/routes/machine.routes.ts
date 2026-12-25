import { Router } from "express";
import type { Request, Response } from "express";
import { AppDataSource } from "../data-source.js";
import { Machine } from "../models/machine.js";
import { initialMachines } from "../seeds/machines.js";
import { Session } from "../models/session.js";
import { validateId } from "../middleware/validateId.js";
import { requireAdmin } from "../middleware/requireAdmin.js";
import { requireAuth } from "../middleware/requireAuth.js";
import { Attendance } from "../models/attendance.js";
import { LessThan } from "typeorm";

const router = Router();

router.get("/", async (req: Request, res: Response) => {
  const machines = await AppDataSource.getRepository(Machine).find();
  res.json(machines);
});

router.get("/:id/sessions", validateId, async (req: Request, res: Response) => {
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
});
router.post(
  "/:id/sessions",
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
      const attendanceRepo = AppDataSource.getRepository(Attendance);

      const attendance = await attendanceRepo.findOne({
        where: {
          user: { id: user.id },
          session: { machine: { id: machineId }, date: LessThan(new Date()) },
          confirmed: true,
        },
      });
      if (!attendance) {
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

      if (newStart < existingEnd && newEnd > existingStart) {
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

router.post("/", requireAdmin, async (req: Request, res: Response) => {
  const name = req.body?.name;

  if (typeof name !== "string" || name.trim() === "") {
    return res.status(400).json({ error: "Machine name is required." });
  }
  const type = req.body?.type;

  if (typeof type !== "string" || type.trim() === "") {
    return res.status(400).json({ error: "Machine type is required." });
  }

  const status = req.body?.status;
  const image = req.body?.image ?? null;
  if (status !== "In service" && status !== "Out of service") {
    return res.status(400).json({ error: "Invalid machine status." });
  }
  if (image !== null && typeof image !== "string") {
    return res.status(400).json({ error: "Invalid image." });
  }

  const repo = AppDataSource.getRepository(Machine);

  const machine = repo.create({
    name: name.trim(),
    type: type.trim(),
    status,
    image,
  });
  const saved = await repo.save(machine);
  return res.status(201).json(saved);
});

router.patch(
  "/:id",
  requireAdmin,
  validateId,
  async (req: Request, res: Response) => {
    const id = Number(req.params.id);
    const status = req.body?.status;

    if (status !== "In service" && status !== "Out of service") {
      return res.status(400).json({ error: "Invalid machine status." });
    }

    const repo = AppDataSource.getRepository(Machine);
    const machine = await repo.findOneBy({ id });

    if (!machine) {
      return res.status(404).json({ error: "Machine not found." });
    }

    machine.status = status;
    const savedMachine = await repo.save(machine);
    return res.status(200).json(savedMachine);
  },
);

router.delete(
  "/:id",
  requireAdmin,
  validateId,
  async (req: Request, res: Response) => {
    const id = Number(req.params.id);

    if (initialMachines.some((machine) => machine.id === id)) {
      return res.status(403).json({
        error: "This machine cannot be deleted.",
      });
    }

    const repo = AppDataSource.getRepository(Machine);
    const result = await repo.delete({ id });

    if (result.affected === 0) {
      return res.status(404).json({ error: "Machine not found." });
    }

    return res.status(204).send();
  },
);

export default router;
