import type { Request, Response } from "express";
import { AppDataSource } from "../../data-source.js";
import { Machine } from "../../models/machine.js";
import { initialMachines } from "../../seeds/machines.js";
import type { CreateMachineDto } from "../../dtos/createMachineDto.js";
import { validateCreateMachine } from "../../dtos/createMachineDto.js";
import type { UpdateMachineStatusDto } from "../../dtos/updateMachineStatusDto.js";
import { validateUpdateMachineStatus } from "../../dtos/updateMachineStatusDto.js";
import { toMachineResponse } from "../../dtos/machineResponseDto.js";

const machineRepository = AppDataSource.getRepository(Machine);

export async function getMachines(req: Request, res: Response) {
  const machines = await machineRepository.find();
  return res.json(machines.map(toMachineResponse));
}

export async function createMachine(req: Request, res: Response) {
  const validation = validateCreateMachine(req.body);

  if (!validation.isValid) {
    return res.status(400).json({
      error: validation.errors[0],
    });
  }

  const dto: CreateMachineDto = req.body;

  const machine = machineRepository.create({
    name: dto.name.trim(),
    type: dto.type.trim(),
    status: dto.status,
    image: dto.image ?? null,
  });
  const saved = await machineRepository.save(machine);
  return res.status(201).json(toMachineResponse(saved));
}

export async function updateMachineStatus(req: Request, res: Response) {
  const id = Number(req.params.id);
  const validation = validateUpdateMachineStatus(req.body);

  if (!validation.isValid) {
    return res.status(400).json({
      error: validation.errors[0],
    });
  }

  const dto: UpdateMachineStatusDto = req.body;

  const machine = await machineRepository.findOneBy({ id });

  if (!machine) {
    return res.status(404).json({
      error: "Machine not found.",
    });
  }

  machine.status = dto.status;

  const savedMachine = await machineRepository.save(machine);
  return res.status(200).json(toMachineResponse(savedMachine));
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
