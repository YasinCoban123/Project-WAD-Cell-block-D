import type { Request, Response } from "express";
import { AppDataSource } from "../../data-source.js";
import { Project } from "../../models/project.js";

export const getProjects = async (req: Request, res: Response) => {
  const projects = await AppDataSource.getRepository(Project).find();
  res.json(projects);
};

export const createProject = async (req: Request, res: Response) => {
  const data = AppDataSource.getRepository(Project);
  const saved = await data.save(data.create(req.body));
  res.status(201).json(saved);
};

export const updateProject = async (req: Request, res: Response) => {
  const data = AppDataSource.getRepository(Project);
  const project = await data.findOneBy({ id: Number(req.params.id) });
  if (!project) return res.status(404).json({ message: "Project not found" });

  data.merge(project, req.body);
  res.json(await data.save(project));
};

export const deleteProject = async (req: Request, res: Response) => {
  const data = AppDataSource.getRepository(Project);
  const project = await data.findOneBy({ id: Number(req.params.id) });
  if (!project) return res.status(404).json({ message: "Project not found" });

  await data.remove(project);
  res.status(204).send();
};