import { Router } from "express";
import { getProjects, createProject } from "../controllers/api/project.controller.js";

const router = Router();

router.get("/api/projects", getProjects);
router.post("/api/projects", createProject);

export default router;