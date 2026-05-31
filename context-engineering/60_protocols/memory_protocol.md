# Protocolo · Memoria (cells / fields)

## Memoria de corto plazo (cells)

- **Mecanismo:** `PostgresSaver` (`@langchain/langgraph-checkpoint-postgres`) como
  checkpointer del grafo supervisor.
- **Clave:** `thread_id` (uno por conversación; el frontend lo genera con `crypto.randomUUID()`).
- **Qué persiste:** el estado completo del grafo por paso (`messages`, `module`,
  `scope`), permitiendo:
  - continuar un thread tras recargar la página,
  - reanudar un `interrupt` de HITL (el estado pausado queda guardado).

## Consolidación / pruning (token economy)

- Conservar crudas las últimas N≈10 interacciones.
- Resumir el resto en un mensaje de sistema compacto (fase futura).
- Al cambiar de cliente (`scope.cliente`), no arrastrar filas de tools anteriores.

## Memoria semántica (fields — fase futura)

- **Mecanismo:** `pgvector` (ya habilitado en el schema con `CREATE EXTENSION vector`).
- **Uso previsto:** indexar hechos/consultas frecuentes y FAQs de cuentas corrientes
  para recuperación por similitud (RAG), reduciendo tokens y mejorando consistencia.
- **Principio (MEM1):** sinergia memoria-razonamiento supera a expandir el contexto.

## Reglas

1. Nunca persistir secretos (tokens JWT, API keys) en el estado del grafo.
2. El `audit_log` es independiente de la memoria conversacional: registra hechos de
   negocio (escrituras), no el diálogo.
