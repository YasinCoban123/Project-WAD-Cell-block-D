import { Router } from "express";
import { getProjects, createProject, updateProject, deleteProject, getMyProjects, getProject } from "../controllers/api/project.controller.js";
import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/", getProjects);
router.get("/mine", authenticateToken, getMyProjects);
router.get("/:id", getProject);
router.post("/", authenticateToken, createProject);
router.put("/:id", authenticateToken, updateProject);
router.delete("/:id", authenticateToken, deleteProject);

export default router;