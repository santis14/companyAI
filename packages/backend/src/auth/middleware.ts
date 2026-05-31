import type { NextFunction, Request, Response } from "express";
import { verifyToken } from "./service.js";
import type { AuthUser } from "../shared/types.js";

/** Extiende Request con el usuario autenticado. */
export interface AuthedRequest extends Request {
  user?: AuthUser;
}

/** Middleware: exige un Bearer token válido e inyecta req.user. */
export function requireAuth(
  req: AuthedRequest,
  res: Response,
  next: NextFunction,
): void {
  const header = req.headers.authorization ?? "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) {
    res.status(401).json({ error: "Falta el token de autenticación." });
    return;
  }
  const user = verifyToken(token);
  if (!user) {
    res.status(401).json({ error: "Token inválido o expirado." });
    return;
  }
  req.user = user;
  next();
}
