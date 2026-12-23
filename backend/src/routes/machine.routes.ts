import { Router } from "express";
import type { Request, Response, NextFunction } from "express";
import { AppDataSource } from "../data-source.js";
import { Machine } from "../models/machine.js";
import jwt from "jsonwebtoken";
import { initialMachines } from "../seeds/machines.js";

const router = Router();

function requireAdmin(req: Request, res: Response, next: NextFunction) {
  const authorization = req.get("Authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Login required." });
  }
  const token = authorization.slice("Bearer ".length);

  const secret = process.env.JWT_SECRET;

  if (!secret) {
    return res.status(500).json({ error: "Authentication is not configured." });
  }

  try {
    const decoded = jwt.verify(token, secret);

    if (typeof decoded === "string" || decoded.role !== "admin") {
      return res.status(403).json({ error: "Admin access required." });
    }
  } catch {
    return res.status(401).json({ error: "Invalid or expired token." });
  }
  next();
}

router.get("/", async (req: Request, res: Response) => {
  const machines = await AppDataSource.getRepository(Machine).find();
  res.json(machines);
});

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

router.patch("/:id", requireAdmin, async (req: Request, res: Response) => {
  const id = Number(req.params.id);
  const status = req.body?.status;

  if (!Number.isSafeInteger(id) || id < 1) {
    return res.status(400).json({ error: "Invalid machine ID." });
  }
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
});

router.delete("/:id", requireAdmin, async (req: Request, res: Response) => {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id < 1) {
    return res.status(400).json({ error: "Invalid machine ID." });
  }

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
});

export default router;
