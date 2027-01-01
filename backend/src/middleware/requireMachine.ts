import type { Request, Response, NextFunction } from "express";
import { AppDataSource } from "../data-source.js";
import { Machine } from "../models/machine.js";
export async function requireMachine(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const machineId = Number(req.params.id);
  const machineRepo = AppDataSource.getRepository(Machine);

  const machine = await machineRepo.findOneBy({ id: machineId });

  if (!machine) {
    return res.status(404).json({
      error: "Machine not found.",
    });
  }

  res.locals.machine = machine;
  next();
}
