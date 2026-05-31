import type { CompiledStateGraph } from "@langchain/langgraph";
import { buildCuentasCorrientesAgent } from "../agents/cuentas-corrientes/graph.js";

/**
 * Contrato de un módulo del asistente.
 * Agregar un módulo nuevo = implementar esto y registrarlo en `modules` abajo.
 * El supervisor enruta por `keywords` (o, a futuro, por clasificación con LLM).
 */
export interface ModuleDef {
  /** Identificador único, ej. "cuentas-corrientes". */
  name: string;
  /** Etiqueta legible para el panel/UX. */
  label: string;
  /** Palabras clave para el ruteo por intención. */
  keywords: string[];
  /** Construye el subgrafo (agente) del módulo. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  build: () => Promise<CompiledStateGraph<any, any, any>>;
}

export const modules: ModuleDef[] = [
  {
    name: "cuentas-corrientes",
    label: "Cuentas Corrientes",
    keywords: [
      "factura", "facturas", "saldo", "deuda", "pago", "pagos", "cuenta",
      "cuenta corriente", "vencid", "aging", "cliente", "cobranza", "estado de cuenta",
    ],
    build: buildCuentasCorrientesAgent,
  },
  // 👇 Próximos módulos (tesorería, compras, RRHH…) se agregan acá.
];

/** Módulo por defecto cuando el router no encuentra coincidencia clara. */
export const DEFAULT_MODULE = "cuentas-corrientes";

/** Ruteo simple por palabras clave sobre el último mensaje del usuario. */
export function routeByKeywords(text: string): string {
  const lower = text.toLowerCase();
  for (const m of modules) {
    if (m.keywords.some((k) => lower.includes(k))) return m.name;
  }
  return DEFAULT_MODULE;
}
