import { Router } from "express";
import { validateId } from "../middleware/validateId.js";
import { requireAdmin } from "../middleware/requireAdmin.js";
import {
  getMachines,
  createMachine,
  updateMachineStatus,
  deleteMachine,
} from "../controllers/api/machine.controller.js";

const router = Router();

router.get("/", getMachines);

router.post("/", requireAdmin, createMachine);

router.patch("/:id", requireAdmin, validateId, updateMachineStatus);

router.delete("/:id", requireAdmin, validateId, deleteMachine);
export default router;
