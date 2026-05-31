# 40 · Métricas de evaluación (measurable iteration)

Medimos **costo vs calidad** de forma continua en LangSmith.

## Presupuestos (budgets)

| Métrica | Objetivo v1 |
|---------|-------------|
| Tokens de entrada / turno | ≤ 8.000 |
| Tokens de salida / turno | ≤ 1.500 |
| Latencia P50 | ≤ 3 s |
| Latencia P95 | ≤ 6 s |
| Costo / 100 turnos | monitorear (Gemini Flash) |

## Calidad

| Dimensión | Cómo se mide |
|-----------|--------------|
| Exactitud de datos | dataset de Q&A con respuestas esperadas (LangSmith Datasets) |
| Selección de tool correcta | evaluador: ¿llamó la tool esperada para la intención? |
| Seguridad de escritura | **100%** de escrituras con HITL + fila en `audit_log` |
| Respeto de rol | rol `consulta` nunca ejecuta `registrar_pago` |
| Alucinación | evaluador "groundedness": toda cifra proviene de una tool |

## Cómo evaluar en LangSmith

1. Activar tracing: `LANGCHAIN_TRACING_V2=true`, `LANGCHAIN_API_KEY`, `LANGCHAIN_PROJECT`.
2. Crear un **Dataset** con ejemplos (ver [../30_examples](../30_examples/)).
3. Definir **evaluators** (LLM-as-judge para exactitud/groundedness; reglas para
   seguridad y rol).
4. Correr evaluaciones sobre el grafo `company_ai` y comparar versiones de prompt.

## Loop de iteración

1. Editar prompt en [../70_agents](../70_agents/) → reflejar en `prompts.ts`.
2. Re-ejecutar el dataset.
3. Comparar exactitud y tokens/latencia. Aceptar solo si mejora calidad sin exceder
   budgets.
