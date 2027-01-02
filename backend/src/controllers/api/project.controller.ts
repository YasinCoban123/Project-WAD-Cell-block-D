import type { Request, Response } from "express";
import { AppDataSource } from "../../data-source.js";
import { Project } from "../../models/project.js";
import type { CreateProjectDto } from "../../dtos/createProjectDto.js";
import { validateCreateProject } from "../../dtos/createProjectDto.js";
import { Like } from "typeorm";

export const getProject = async (req: Request, res: Response) => {
  const project = await AppDataSource.getRepository(Project).findOneBy({
    id: Number(req.params.id),
    status: "published",
  });
  if (!project) return res.status(404).json({ message: "Project not found" });
  res.json(project);
};

export const getProjects = async (req: Request, res: Response) => {
  const search = typeof req.query.search === "string" ? req.query.search.trim() : "";
  const like = Like(`%${search}%`);

  const where: any[] = [
    { status: "published", name: like },
    { status: "published", description: like },
    { status: "published", tools: like },
  ];

  const projects = await AppDataSource.getRepository(Project).find({ where });
  res.json(projects);
};

export const getMyProjects = async (req: Request, res: Response) => {
  const userId = req.user?.id;
  if (!userId) return res.status(401).json({ message: "Unauthorized" });

  const projects = await AppDataSource.getRepository(Project).find({
    where: { user: { id: userId } },
  });
  res.json(projects);
};

export const createProject = async (req: Request, res: Response) => {
  const validation = validateCreateProject(req.body);
  if (!validation.isValid) {
    return res.status(400).json({ errors: validation.errors });
  }

  const dto: CreateProjectDto = req.body;
  const data = AppDataSource.getRepository(Project);

  const unfinished = await data.findOneBy({ user: { id: req.user!.id }, status: "active" });
  if (unfinished) {
    return res.status(409).json({ message: "Publish your current project first" });
  }

  const saved = await data.save(data.create({
    name: dto.name,
    description: dto.description,
    tools: dto.tools,
    webAddress: dto.webAddress,
    timePerTool: dto.timePerTool ?? 0,
    status: dto.status,
    user: { id: req.user!.id },
  }));
  res.status(201).json(saved);
};

export const updateProject = async (req: Request, res: Response) => {
  const data = AppDataSource.getRepository(Project);
  const project = await data.findOneBy({
  id: Number(req.params.id),
  user: { id: req.user!.id },
  });

  if (!project) {
    return res.status(404).json({ message: "Project not found" });
  }

  if (project.status === "published") {
    return res.status(403).json({ message: "Published projects cannot be changed" });
  }

  data.merge(project, req.body);
  res.json(await data.save(project));
};

export const deleteProject = async (req: Request, res: Response) => {
  const data = AppDataSource.getRepository(Project);
  const project = await data.findOne({
  where: { id: Number(req.params.id) },
  relations: { user: true },
  });
  if (!project) return res.status(404).json({ message: "Project not found" });
  if (project.user?.id !== req.user!.id) {
    return res.status(403).json({ message: "Forbidden" });
  }
  if (project.status === "published") {
    return res.status(400).json({ message: "Published projects cannot be deleted" });
  }

  await data.remove(project);
  res.status(204).send();
};