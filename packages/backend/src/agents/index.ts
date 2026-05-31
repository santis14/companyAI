import { buildSupervisor, type Supervisor } from "./supervisor.js";

let supervisorPromise: Promise<Supervisor> | null = null;

/** Devuelve el grafo supervisor compilado (singleton, lazy). */
export function getSupervisor(): Promise<Supervisor> {
  if (!supervisorPromise) supervisorPromise = buildSupervisor();
  return supervisorPromise;
}
