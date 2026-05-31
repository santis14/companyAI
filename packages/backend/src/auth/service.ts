import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { query } from "../shared/db.js";
import { config } from "../shared/config.js";
import type { AuthUser, Rol } from "../shared/types.js";

interface UserRow {
  id: string;
  email: string;
  nombre: string;
  password_hash: string;
  rol: Rol;
  activo: boolean;
}

/** Verifica credenciales y devuelve { token, user } o null si son inválidas. */
export async function login(
  email: string,
  password: string,
): Promise<{ token: string; user: AuthUser } | null> {
  const rows = await query<UserRow>(
    `SELECT u.id, u.email, u.nombre, u.password_hash, u.activo, r.nombre AS rol
     FROM users u JOIN roles r ON r.id = u.rol_id
     WHERE u.email = $1`,
    [email],
  );
  const row = rows[0];
  if (!row || !row.activo) return null;

  const ok = await bcrypt.compare(password, row.password_hash);
  if (!ok) return null;

  const user: AuthUser = {
    id: row.id,
    email: row.email,
    nombre: row.nombre,
    rol: row.rol,
  };
  const token = jwt.sign(user, config.auth.jwtSecret, {
    expiresIn: config.auth.expiresIn,
  } as jwt.SignOptions);
  return { token, user };
}

/** Valida un JWT y devuelve el usuario, o null si es inválido/expiró. */
export function verifyToken(token: string): AuthUser | null {
  try {
    const decoded = jwt.verify(token, config.auth.jwtSecret) as AuthUser & {
      iat?: number;
      exp?: number;
    };
    return {
      id: decoded.id,
      email: decoded.email,
      nombre: decoded.nombre,
      rol: decoded.rol,
    };
  } catch {
    return null;
  }
}
