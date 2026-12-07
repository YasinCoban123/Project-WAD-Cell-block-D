import { Router } from "express";
import { getProjects, createProject } from "../controllers/api/project.controller.js";

const router = Router();

router.get("/", getProjects);
router.post("/", createProject);

export default router;