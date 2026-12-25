import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const authorization = req.get("Authorization");

  if (!authorization?.startsWith("Bearer ")) {
    return res.status(401).json({ error: "Login required." });
  }

  const token = authorization.slice("Bearer ".length);
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    return res.status(500).json({ error: "Authentication is not configured." });
  }

  try {
    const decoded = jwt.verify(token, secret);

    if (typeof decoded === "string") {
      return res.status(401).json({ error: "Invalid token." });
    }
    if (
      !Number.isSafeInteger(decoded.id) ||
      decoded.id < 1 ||
      typeof decoded.role !== "string"
    ) {
      return res.status(401).json({ error: "Invalid token." });
    }

    res.locals.user = {
      id: decoded.id,
      role: decoded.role,
    };
  } catch {
    return res.status(401).json({ error: "Invalid or expired token." });
  }

  next();
}
