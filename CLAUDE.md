# CLAUDE.md — Company AI

Asistente de IA **modular** para una empresa. v1: **cuentas corrientes**
(clientes, facturas, pagos, saldos, aging). Se irán sumando módulos (tesorería,
compras, RRHH, …) sin reescribir el núcleo.

## Stack

| Capa            | Tecnología |
|-----------------|-----------|
| Razonamiento    | LangGraph.js + Google Gemini (`@langchain/google-genai`) |
| Datos           | Postgres + pgvector, accedido por **MCP** (`crystaldba/postgres-mcp`, R/W) |
| Observabilidad  | LangSmith |
| Frontend        | React + Vite + shadcn/ui + assistant-ui (Generative UI) |
| Auth            | JWT propio (backend Node), roles en Postgres |
| Infra           | Docker + docker-compose |

## Estructura

```
packages/backend   → Node + LangGraph (grafos, tools, MCP, auth, server)
packages/frontend  → Vite + React + shadcn + assistant-ui (dashboard + chat)
packages/db        → schema.sql + seed.sql (init de Postgres)
context-engineering→ prompts, schemas, protocolos y specs (fuente de verdad)
```

## Principios (Context Engineering — davidkimai)

- **Token economy**: incluir solo el contexto necesario por turno.
- **First principles**: arrancar mínimo; sumar complejidad cuando se demuestre.
- **Symbolic structure**: usar JSON/YAML/Markdown y delimitadores.
- **Modular cognitive tools**: razonamiento en plantillas reutilizables.
- **Measurable iteration**: medir tokens/latencia/calidad en LangSmith.
- Progresión biológica: *atoms → molecules → cells → organs → fields*.

## Reglas clave

- **Los system prompts viven en `context-engineering/70_agents/*.md`** y el backend
  los importa desde `prompts.ts`. Única fuente de verdad.
- **Escrituras a DB vía LLM**: SIEMPRE con `interrupt()` (HITL) + chequeo de rol +
  fila en `audit_log`. Nunca escribir sin confirmación.
- **Agregar un módulo** = crear un subgrafo + sus tools + sus componentes UI y
  registrarlo en `packages/backend/src/modules/registry.ts`. No tocar el supervisor.

## Agent Skills (Claude)

El context engineering está adaptado a **Claude Agent Skills** en
`.claude/skills/` (formato `SKILL.md`, *progressive disclosure*). Se activan por
contexto: arquitectura, agregar módulos, generative UI, escrituras seguras,
consultas MCP, curación de contexto y evaluación con LangSmith. Ver
`.claude/skills/README.md`. Los `.md` de `context-engineering/` siguen siendo la
fuente de verdad; las skills resumen y enlazan.

## Comandos

```bash
cp .env.example .env          # completar GOOGLE_API_KEY, LANGCHAIN_API_KEY, JWT_SECRET
docker compose up --build     # levanta db + postgres-mcp + backend + frontend
# Frontend: http://localhost:5173   Backend/LangGraph: http://localhost:2024
```
