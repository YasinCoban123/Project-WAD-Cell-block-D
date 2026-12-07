import { Router } from "express";
import { getAllTools, addTool, getTool } from "../controllers/api/tool.controller.js";
import { authenticateToken, requireAdmin } from "../middleware/auth.middleware.js";

const router = Router();

router.use(authenticateToken);
router.get("/", getAllTools);
router.get("/:id", getTool);
router.post("/", requireAdmin, addTool)

export default router;