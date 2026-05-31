import { Router } from "express";
import { login } from "./service.js";
import { requireAuth, type AuthedRequest } from "./middleware.js";

export const authRouter = Router();

authRouter.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};
  if (!email || !password) {
    res.status(400).json({ error: "email y password son requeridos." });
    return;
  }
  const result = await login(email, password);
  if (!result) {
    res.status(401).json({ error: "Credenciales inválidas." });
    return;
  }
  res.json(result);
});

authRouter.get("/me", requireAuth, (req: AuthedRequest, res) => {
  res.json({ user: req.user });
});
