import { Router } from "express";
import { requireAuth } from "../middleware/requireAuth.js";
import { validateId } from "../middleware/validateId.js";
import { requireSessionLeader } from "../middleware/requireSessionLeader.js";
import { requireMachine } from "../middleware/requireMachine.js";
import {
  getMachineSessions,
  createSession,
  registerForSession,
  getSessionParticipants,
  confirmAttendance,
  getMyAttendance,
} from "../controllers/api/session.controller.js";

const router = Router();

router.get(
  "/machines/:id/sessions",
  validateId,
  requireMachine,
  getMachineSessions,
);

router.post(
  "/machines/:id/sessions",
  requireAuth,
  validateId,
  requireMachine,
  createSession,
);

router.post(
  "/sessions/:id/attendance",
  requireAuth,
  validateId,
  registerForSession,
);

router.get(
  "/sessions/:id/attendance",
  requireAuth,
  validateId,
  requireSessionLeader,
  getSessionParticipants,
);

router.patch(
  "/sessions/:id/attendance/:attendanceId",
  requireAuth,
  validateId,
  requireSessionLeader,
  confirmAttendance,
);

router.get(
  "/machines/:id/my-attendance",
  requireAuth,
  validateId,
  requireMachine,
  getMyAttendance,
);

export default router;
