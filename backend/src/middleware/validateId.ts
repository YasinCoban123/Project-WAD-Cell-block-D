import type { Request, Response, NextFunction } from "express";

export function validateId(req: Request, res: Response, next: NextFunction) {
  const id = Number(req.params.id);

  if (!Number.isSafeInteger(id) || id < 1) {
    return res.status(400).json({ error: "Invalid ID." });
  }

  next();
}
