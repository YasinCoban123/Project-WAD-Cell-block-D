import type { Request, Response, NextFunction } from "express";
import { AppDataSource } from "../data-source.js";
import { Session } from "../models/session.js";

export async function requireSessionLeader(
  req: Request,
  res: Response,
  next: NextFunction,
) {
  const sessionId = Number(req.params.id);
  const userId = res.locals.user.id;

  const sessionRepo = AppDataSource.getRepository(Session);

  const session = await sessionRepo.findOne({
    where: { id: sessionId },
    relations: { leader: true },
    select: {
      id: true,
      date: true,
      durationMinutes: true,
      leader: { id: true },
    },
  });

  if (!session) {
    return res.status(404).json({ error: "Session not found." });
  }

  if (session.leader.id !== userId) {
    return res.status(403).json({
      error: "Only the session leader can perform this action.",
    });
  }

  res.locals.session = session;
  next();
}
