---
name: add-langgraph-module
description: >
  Cómo agregar un módulo de dominio nuevo (tesorería, compras, RRHH, etc.) al
  asistente Company AI sin tocar el núcleo. Usar cuando se pida sumar una nueva
  área de negocio, un nuevo agente especialista, o ampliar las capacidades del
  asistente más allá de cuentas corrientes. Cubre el patrón supervisor, el
  contrato ModuleDef, el registry y el aislamiento de contexto entre módulos.
---

# Agregar un módulo de LangGraph

El supervisor enruta cada turno a un **módulo**. Un módulo = subgrafo (agente) +
sus tools + sus componentes UI. **El núcleo (supervisor) NO se modifica.**

## Pasos

### 1. Crear el subgrafo del módulo
Carpeta `packages/backend/src/agents/<modulo>/` con:
- `prompts.ts` — system prompt (reflejar en `context-engineering/70_agents/<modulo>.md`)
- `tools.ts` — tools del módulo (ver skills `generative-ui-tool` y `safe-db-writes`)
- `graph.ts` — builder que devuelve un agente ReAct compilado **sin checkpointer**:

```ts
export async function buildTesoreriaAgent() {
  const mcpTools = await getPostgresMcpTools().catch(() => []);
  return createReactAgent({
    llm: makeLLM({ temperature: 0 }),
    tools: [...tesoreriaTools, ...mcpTools],
    prompt: TESORERIA_SYSTEM,
  });
}
```

### 2. Registrar el módulo
En [modules/registry.ts](../../../packages/backend/src/modules/registry.ts), agregar
una entrada `ModuleDef`:

```ts
{
  name: "tesoreria",
  label: "Tesorería",
  keywords: ["caja", "banco", "conciliación bancaria", "flujo de fondos"],
  build: buildTesoreriaAgent,
}
```

El supervisor lo agrega automáticamente como **nodo subgrafo** y rutea por
`keywords`. Los `interrupt()` (HITL) de sus tools se propagan al checkpointer
superior porque el subgrafo se monta como nodo (no se invoca a mano).

### 3. Registrar sus componentes UI
En [components/generative/index.tsx](../../../packages/frontend/src/components/generative/index.tsx)
agregar las tool UIs del módulo (una por tool que renderice).

## Por qué este patrón (trade-offs)

- **Aislamiento de contexto:** cada módulo tiene su prompt y sus tools; no
  contamina a los demás (evita "lost-in-the-middle" por prompts gigantes).
- **Ruteo por keywords (v1):** simple y determinista. Si crecen los módulos y se
  solapan, migrar el router a clasificación con LLM en
  `agents/supervisor.ts` (función `router`), manteniendo el resto igual.
- **Sin checkpointer en subgrafos:** un único checkpointer (en el supervisor)
  evita estados duplicados y permite reanudar interrupts.

## Checklist

- [ ] `prompts.ts` + doc espejo en `70_agents/`
- [ ] tools con schema Zod y, si escriben, patrón HITL
- [ ] `graph.ts` sin checkpointer
- [ ] entrada en `registry.ts` con keywords representativas
- [ ] tool UIs montadas en el frontend
- [ ] (opcional) dataset de ruteo en LangSmith (skill `langsmith-evaluation`)

## Referencias
- `context-engineering/70_agents/supervisor.md`
- Skill `company-ai-architecture`
