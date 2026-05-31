# Agent Skills · Company AI

Adaptación del **context engineering** del proyecto al formato de **Claude Agent
Skills**, siguiendo
[muratcankoylan/Agent-Skills-for-Context-Engineering](https://github.com/muratcankoylan/Agent-Skills-for-Context-Engineering).

## Cómo funcionan (progressive disclosure)

Cada skill es un `SKILL.md` con frontmatter (`name` + `description`). Al iniciar,
el agente solo carga **nombre + descripción**; el cuerpo completo se carga solo
cuando la tarea activa la skill. Esto mantiene el contexto liviano y de alta señal.

> Regla: `SKILL.md` accionable y **< 500 líneas**. El detalle profundo vive en
> `context-engineering/` (referenciado desde cada skill) o en `references/`.

## Skills disponibles

| Skill | Activar cuando… |
|-------|-----------------|
| [`company-ai-architecture`](company-ai-architecture/SKILL.md) | empezás a trabajar en el repo; necesitás ubicar archivos y el flujo end-to-end |
| [`add-langgraph-module`](add-langgraph-module/SKILL.md) | sumás un módulo de dominio (tesorería, compras, RRHH…) |
| [`generative-ui-tool`](generative-ui-tool/SKILL.md) | creás una tool que renderiza un componente (tarjeta/tabla/gráfico) |
| [`safe-db-writes`](safe-db-writes/SKILL.md) | agregás una operación que **escribe** en la DB (HITL + rol + audit) |
| [`mcp-postgres-queries`](mcp-postgres-queries/SKILL.md) | escribís/depurás lecturas vía el MCP de Postgres |
| [`context-window-curation`](context-window-curation/SKILL.md) | administrás tokens/memoria; respuestas degradadas o caras |
| [`langsmith-evaluation`](langsmith-evaluation/SKILL.md) | medís o mejorás calidad (tracing, datasets, evaluadores) |

## Relación con `context-engineering/`

- `context-engineering/` = **fuente de verdad** (teoría, prompts canónicos,
  esquemas, protocolos, métricas) en la jerarquía de davidkimai.
- `.claude/skills/` = **capa operativa para Claude**: instrucciones accionables y
  activables por contexto que apuntan a esos documentos.

No hay duplicación de la verdad: las skills resumen y enlazan; los documentos
mandan. Al cambiar un prompt, actualizá `70_agents/*.md` + `prompts.ts`; las
skills no necesitan tocarse salvo que cambie el patrón.
