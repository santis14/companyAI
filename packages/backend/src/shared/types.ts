/** Roles del sistema (coinciden con la tabla `roles`). */
export type Rol = "admin" | "contador" | "consulta";

/** Identidad autenticada que viaja en el JWT y se inyecta al grafo. */
export interface AuthUser {
  id: string;
  email: string;
  nombre: string;
  rol: Rol;
}

/** Roles habilitados para ejecutar escrituras (registrar pagos, etc.). */
export const ROLES_ESCRITURA: Rol[] = ["admin", "contador"];

export function puedeEscribir(rol: Rol): boolean {
  return ROLES_ESCRITURA.includes(rol);
}
