import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));

/**
 * Raíces candidatas donde puede vivir `context-engineering/` según el entorno:
 * - dev (tsx desde packages/backend): cwd = packages/backend → repo root = cwd/../..
 * - Docker (WORKDIR /app, con context-engineering copiado): cwd = /app
 * - relativo al archivo compilado (dist/shared) como último recurso
 */
const ROOTS = [
  process.cwd(),
  resolve(process.cwd(), "..", ".."),
  "/app",
  resolve(here, "..", "..", "..", ".."),
];

const cache = new Map<string, string>();

/**
 * Carga un system prompt CANÓNICO desde un .md de context-engineering/70_agents.
 * Extrae el primer bloque cercado ```text … ``` (el prompt ejecutable).
 *
 * Única fuente de verdad: el .md. Si cambia el prompt, se edita SOLO el .md.
 */
export function loadSystemPrompt(relPath: string): string {
  if (cache.has(relPath)) return cache.get(relPath)!;

  let lastErr: unknown;
  for (const root of ROOTS) {
    try {
      const md = readFileSync(resolve(root, relPath), "utf8");
      const block = extractTextBlock(md);
      if (block) {
        cache.set(relPath, block);
        return block;
      }
    } catch (e) {
      lastErr = e;
    }
  }
  throw new Error(
    `No se pudo cargar el prompt canónico "${relPath}". ` +
      `Verificá que el .md exista y contenga un bloque \`\`\`text. (${String(lastErr)})`,
  );
}

/** Extrae el contenido del primer bloque cercado con ```text. */
function extractTextBlock(md: string): string | null {
  const m = md.match(/```text\s*\n([\s\S]*?)```/);
  return m ? m[1].trim() : null;
}
