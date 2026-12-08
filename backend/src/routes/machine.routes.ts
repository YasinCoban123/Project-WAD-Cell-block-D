import { Router } from "express";
import type { Request, Response } from "express";
import { AppDataSource } from "../data-source.js";
import { Machine } from "../models/machine.js";

const router = Router();

router.get("/", async (req: Request, res: Response) => {
  const machines = await AppDataSource.getRepository(Machine).find();
  res.json(machines);
});

router.post("/", async (req: Request, res: Response) => {
  const name = req.body?.name;

  if (typeof name !== "string" || name.trim() === "") {
    return res.status(400).json({ error: "Machine name is required." });
  }
  const type = req.body?.type;

  if (typeof type !== "string" || type.trim() === "") {
    return res.status(400).json({ error: "Machine type is required." });
  }

  const status = req.body?.status;
  if (status !== "In service" && status !== "Out of service") {
    return res.status(400).json({ error: "Invalid machine status." });
  }
  const repo = AppDataSource.getRepository(Machine);

  const image = req.body?.image;

  if (
    image != null &&
    (typeof image !== "string" ||
      !/^data:image\/(?:jpeg|png|webp|gif);base64,/.test(image))
  ) {
    return res.status(400).json({ error: "Unsupported machine image." });
  }
  const machine = repo.create({
    name: name.trim(),
    type: type.trim(),
    status,
    image: image ?? null,
  });
  const saved = await repo.save(machine);
  return res.status(201).json(saved);
});

export default router;
