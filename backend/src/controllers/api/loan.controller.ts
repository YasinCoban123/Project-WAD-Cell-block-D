import { Loan } from "../../models/loan.js";
import { User } from "../../models/user.js";
import { Tool } from "../../models/tool.js";
import { AppDataSource } from "../../data-source.js";
import { IsNull, Not } from "typeorm";

import type { Request, Response } from "express";

const loanRepository = AppDataSource.getRepository(Loan);
const userRepository = AppDataSource.getRepository(User);
const toolRepository = AppDataSource.getRepository(Tool);

async function getAllLoans(req: Request, res: Response) {
    const filters: any = {};
    if (req.query.userId) {
        filters.user = { id: Number(req.query.userId) };
    }
    if (req.query.toolId) {
        filters.tool = { id: Number(req.query.toolId) };
    }
    if (req.query.active === "true") {
        filters.returnDate = IsNull();
    } else if (req.query.active === "false") {
        filters.returnDate = Not(IsNull());
    }
    const loans = await loanRepository.find({
        where: filters,
        relations: { user: true, tool: true },
    });
    res.json(loans);
}

async function getLoan(req: Request, res: Response) {
    const paramId = Number(req.params.id);
    if (isNaN(paramId)) {
        res.status(400).json({ message: "Bad request" });
        return;
    }
    const loan = await loanRepository.findOne({
        where: { id: paramId },
        relations: { user: true, tool: true },
    });
    if (!loan) {
        res.status(404).json({ message: "Loan not found" });
        return;
    }
    res.json(loan);
}

async function addLoan(req: Request, res: Response) {
    const userId = Number(req.body.userId);
    const toolId = Number(req.body.toolId);
    if (isNaN(userId) || isNaN(toolId)) {
        res.status(400).json({ message: "Loan form invalid" });
        return;
    }

    const user = await userRepository.findOne({ where: { id: userId } });
    if (!user) {
        res.status(404).json({ message: "User not found" });
        return;
    }
    const tool = await toolRepository.findOne({ where: { id: toolId } });
    if (!tool) {
        res.status(404).json({ message: "Tool not found" });
        return;
    }

    const activeLoan = await loanRepository.findOne({
        where: { tool: { id: toolId }, returnDate: IsNull() },
    });
    if (activeLoan) {
        res.status(409).json({ message: "Tool is already on loan" });
        return;
    }

    const newLoan = loanRepository.create({
        loanDate: new Date(),
        user,
        tool,
    });
    const savedLoan = await loanRepository.save(newLoan);
    res.status(201).json(savedLoan);
}

async function returnLoan(req: Request, res: Response) {
    const paramId = Number(req.params.id);
    const { conditionNote } = req.body;
    if (isNaN(paramId)) {
        res.status(400).json({ message: "Bad request" });
        return;
    }
    const loan = await loanRepository.findOne({
        where: { id: paramId },
        relations: { user: true, tool: true },
    });
    if (!loan) {
        res.status(404).json({ message: "Loan not found" });
        return;
    }
    if (loan.returnDate) {
        res.status(409).json({ message: "Loan already returned" });
        return;
    }
    if (!conditionNote || conditionNote.trim() === "") {
        res.status(400).json({ message: "Condition note is required" });
        return;
    }
    loan.conditionNote = conditionNote;
    loan.returnDate = new Date();
    const savedLoan = await loanRepository.save(loan);
    res.json(savedLoan);
}
export { getAllLoans, getLoan, addLoan, returnLoan };