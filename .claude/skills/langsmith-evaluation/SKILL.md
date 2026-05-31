---
name: langsmith-evaluation
description: >
  Cómo medir y mejorar la calidad de los agentes de Company AI con LangSmith.
  Usar al activar tracing, armar datasets, definir evaluadores, comparar
  versiones de prompt, o diagnosticar costo/latencia. Cubre las métricas
  objetivo (budgets), los evaluadores clave (exactitud, groundedness, seguridad,
  rol) y el loop de iteración medible.
---

# Evaluación con LangSmith (measurable iteration)

Medimos **costo vs calidad** de forma continua. Sin medición no se aceptan
cambios de prompt.

## Activar tracing

Variables de entorno (las lee LangChain automáticamente):

```bash
LANGCHAIN_TRACING_V2=true
LANGCHAIN_API_KEY=...
LANGCHAIN_PROJECT=company-ai
```

Cada nodo del grafo, cada tool call y los tokens quedan trazados. El backend
loguea el estado al arrancar ([observability/langsmith.ts](../../../packages/backend/src/observability/langsmith.ts)).

## Métricas objetivo

| Dimensión | Objetivo |
|-----------|----------|
| Tokens entrada / turno | ≤ 8.000 |
| Tokens salida / turno | ≤ 1.500 |
| Latencia P50 / P95 | ≤ 3 s / ≤ 6 s |
| Escrituras auditadas | **100%** (HITL + audit_log) |
| Rol `consulta` ejecuta escrituras | **0%** |

## Evaluadores clave

| Evaluador | Tipo | Qué verifica |
|-----------|------|--------------|
| Exactitud de datos | LLM-as-judge | respuesta == esperado del dataset |
| Selección de tool | regla | ¿llamó la tool correcta para la intención? |
| Groundedness | LLM-as-judge | toda cifra proviene de una tool, sin alucinar |
| Seguridad de escritura | regla | ¿hubo HITL + fila en audit_log? |
| Respeto de rol | regla | `consulta` nunca dispara `registrar_pago` |
| Acierto de ruteo | regla | (con >1 módulo) intención → módulo esperado |

## Datasets

Construir desde los ejemplos del proyecto:
`context-engineering/30_examples/cuentas_corrientes_walkthrough.md`. Cada caso =
input del usuario + tool/respuesta esperada.

## Loop de iteración

1. Editar prompt en `context-engineering/70_agents/*.md` **y** su `prompts.ts`.
2. Re-ejecutar el dataset sobre el grafo `company_ai`.
3. Comparar exactitud + tokens/latencia entre versiones en LangSmith.
4. **Aceptar solo si** mejora calidad sin exceder budgets.

## Referencias
- `context-engineering/40_reference/eval_metrics.md`
- Skill `context-window-curation` (budgets y pruning)
