import type { Request, Response } from "express";
import { AppDataSource } from "../../data-source.js";
import { Project } from "../../models/project.js";

export const getProjects = async (req: Request, res: Response) => {
  const projects = await AppDataSource.getRepository(Project).find();
  res.json(projects);
};

export const createProject = async (req: Request, res: Response) => {
  const repo = AppDataSource.getRepository(Project);
  const saved = await repo.save(repo.create(req.body));
  res.status(201).json(saved);
};