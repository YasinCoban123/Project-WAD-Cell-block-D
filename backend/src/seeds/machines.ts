import { AppDataSource } from "../data-source.js";
import { Machine, MachineStatus } from "../entities/machine.js";

export const initialMachines = [
  {
    id: 1,
    name: "Bertha",
    type: "Laser cutter",
    status: MachineStatus.InService,
  },
  {
    id: 2,
    name: "Spark",
    type: "Laser cutter",
    status: MachineStatus.InService,
  },
  { id: 3, name: "Atlas", type: "3D printer", status: MachineStatus.InService },
  { id: 4, name: "Nova", type: "3D printer", status: MachineStatus.InService },
  { id: 5, name: "Orbit", type: "3D printer", status: MachineStatus.InService },
  { id: 6, name: "Pixel", type: "3D printer", status: MachineStatus.InService },
  { id: 7, name: "Bolt", type: "3D printer", status: MachineStatus.InService },
  { id: 8, name: "Echo", type: "3D printer", status: MachineStatus.InService },
  {
    id: 9,
    name: "Stitch",
    type: "Embroidery machine",
    status: MachineStatus.InService,
  },
];

export async function seedMachines() {
  await AppDataSource.transaction(async (manager) => {
    const repo = manager.getRepository(Machine);

    for (const machine of initialMachines) {
      const existing = await repo.findOneBy({ id: machine.id });

      if (!existing) {
        await repo.insert(machine);
      } else if (
        existing.name !== machine.name ||
        existing.type !== machine.type
      ) {
        throw new Error(`Machine ID ${machine.id} is already in use.`);
      }
    }
  });
}
