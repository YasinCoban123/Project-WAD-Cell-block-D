import { Tool } from "../../models/tool.js";
import { AppDataSource } from "../../data-source.js";
import { ILike } from "typeorm";

import type { Request, Response } from "express";

const toolRepository = AppDataSource.getRepository(Tool);

async function getAllTools(req: Request, res: Response) {
    const filters: any = {};
    if (req.query.name) {
        filters.name = ILike(`%${req.query.name}%`);
    }
    const tools = await toolRepository.find({ where: filters });
    res.json(tools);
}

async function getTool(req: Request, res: Response) {
    const paramId = Number(req.params.id);
    if (isNaN(paramId)) {
        res.status(400).json({ message: "Bad request" });
        return;
    }
    const tool = await toolRepository.findOne({ where: { id: paramId } });
    if (!tool) {
        res.status(404).json({ message: "Tool not found" });
        return;
    }
    res.json(tool);
}

async function addTool(req: Request, res: Response) {
    const tool = req.body;
    if (!tool.name || !tool.description || !tool.condition || !tool.image) {
        res.status(400).json({ message: "Tool form invalid" });
        return;
    }
    const newTool = toolRepository.create({
        name: tool.name,
        description: tool.description,
        condition: tool.condition,
        image: tool.image,
    });
    const savedTool = await toolRepository.save(newTool);
    res.status(201).json(savedTool);
}

export { getAllTools, getTool, addTool };