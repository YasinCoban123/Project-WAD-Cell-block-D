import { Router } from "express";
import { getProjects, createProject, updateProject, deleteProject, getMyProjects } from "../controllers/api/project.controller.js";
import { authenticateToken } from "../middleware/auth.middleware.js";

const router = Router();

router.get("/", getProjects);
router.get("/mine", authenticateToken, getMyProjects);
router.post("/", authenticateToken, createProject);
router.put("/:id", authenticateToken, updateProject);
router.delete("/:id", authenticateToken, deleteProject);

export default router;