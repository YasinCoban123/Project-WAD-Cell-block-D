import type { Request, Response } from "express";
import { AppDataSource } from "../../data-source.js";
import { Machine } from "../../models/machine.js";
import { initialMachines } from "../../seeds/machines.js";

const machineRepository = AppDataSource.getRepository(Machine);

export async function getMachines(req: Request, res: Response) {
  const machines = await machineRepository.find();
  res.json(machines);
}

export async function createMachine(req: Request, res: Response) {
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

  const machine = machineRepository.create({
    name: name.trim(),
    type: type.trim(),
    status,
    image,
  });
  const saved = await machineRepository.save(machine);
  return res.status(201).json(saved);
}

export async function updateMachineStatus(req: Request, res: Response) {
  const id = Number(req.params.id);
  const status = req.body?.status;

  if (status !== "In service" && status !== "Out of service") {
    return res.status(400).json({ error: "Invalid machine status." });
  }

  const machine = await machineRepository.findOneBy({ id });

  if (!machine) {
    return res.status(404).json({ error: "Machine not found." });
  }

  machine.status = status;
  const savedMachine = await machineRepository.save(machine);
  return res.status(200).json(savedMachine);
}

export async function deleteMachine(req: Request, res: Response) {
  const id = Number(req.params.id);

  if (initialMachines.some((machine) => machine.id === id)) {
    return res.status(403).json({
      error: "This machine cannot be deleted.",
    });
  }

  const result = await machineRepository.delete({ id });

  if (result.affected === 0) {
    return res.status(404).json({ error: "Machine not found." });
  }

  return res.status(204).send();
}
