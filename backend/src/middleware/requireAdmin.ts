import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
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

    if (typeof decoded === "string" || decoded.role !== "admin") {
      return res.status(403).json({ error: "Admin access required." });
    }
  } catch {
    return res.status(401).json({ error: "Invalid or expired token." });
  }

  next();
}
