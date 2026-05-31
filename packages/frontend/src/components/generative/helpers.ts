/** Parsea el resultado (string JSON) que devuelven las tools del backend. */
export function parseResult<T = Record<string, unknown>>(result: unknown): T | null {
  if (result == null) return null;
  if (typeof result === "object") return result as T;
  try {
    return JSON.parse(String(result)) as T;
  } catch {
    return null;
  }
}
