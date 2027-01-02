import type { Machine } from "../models/machine.js";

export interface MachineResponseDto {
  id: number;
  name: string;
  type: string;
  status: string;
  image: string | null;
}

export function toMachineResponse(machine: Machine): MachineResponseDto {
  return {
    id: machine.id,
    name: machine.name,
    type: machine.type,
    status: machine.status,
    image: machine.image,
  };
}
