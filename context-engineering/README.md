# Context Engineering · Company AI

Esta carpeta es la **fuente de verdad** de la ingeniería de contexto del asistente:
prompts, esquemas, protocolos, cognitive tools y métricas. Sigue la jerarquía y los
principios del repositorio
[davidkimai/Context-Engineering](https://github.com/davidkimai/Context-Engineering).

## Principio rector

> "Context engineering is the delicate art and science of filling the context window
> with just the right information for the next step." — A. Karpathy

Tratamos el prompt como **un componente** dentro de un sistema mayor: ejemplos,
memoria, tools, esquemas y control de flujo.

## Progresión biológica (cómo mapea a este proyecto)

| Nivel | Concepto | En Company AI |
|-------|----------|---------------|
| **Atoms** | prompts/constraints simples | system prompt del agente ([70_agents](70_agents/)) |
| **Molecules** | ejemplos/few-shot | ejemplos en [30_examples](30_examples/) |
| **Cells** | memoria/estado | checkpointer Postgres, `scope` del estado ([60_protocols/memory_protocol.md](60_protocols/memory_protocol.md)) |
| **Organs** | workflows / agentes especialistas | supervisor + módulos ([70_agents](70_agents/)) |
| **Neural systems** | razonamiento / cognitive tools | [20_templates/cognitive_tools](20_templates/cognitive_tools/) |
| **Fields** | espacios semánticos | pgvector (memoria semántica, fase futura) |

## Estructura

```
00_foundations/   Teoría y norte del proyecto
10_guides/        Puesta en marcha paso a paso
20_templates/     Esquemas (YAML/JSON) y cognitive tools reutilizables
30_examples/      Recorridos de uso reales
40_reference/     Métricas de evaluación (tokens/latencia/calidad)
60_protocols/     Orquestación: memoria y consultas (queries)
70_agents/        Specs ejecutables de cada agente
```

## Convenciones (principios de implementación)

1. **Token economy** — incluir solo el contexto necesario por turno.
2. **First principles** — empezar mínimo; sumar complejidad cuando se demuestre.
3. **Measurable iteration** — medir costo (tokens/latencia) vs calidad en LangSmith.
4. **Symbolic structure** — usar JSON/YAML/Markdown y delimitadores.
5. **Modular cognitive tools** — razonamiento en bloques invocables, no monolitos.
6. **Field thinking** — modelar contexto como espacio dinámico (memoria semántica).

> ⚠ Los `.md` de [70_agents](70_agents/) son la versión canónica de los system
> prompts; el backend los refleja en `packages/backend/src/agents/**/prompts.ts`.

## Adaptación a Claude Agent Skills

Este context engineering está adaptado al formato de **Claude Agent Skills** en
[`.claude/skills/`](../.claude/skills/README.md), siguiendo
[muratcankoylan/Agent-Skills-for-Context-Engineering](https://github.com/muratcankoylan/Agent-Skills-for-Context-Engineering).

- **Esta carpeta** = fuente de verdad (teoría, prompts, esquemas, protocolos).
- **`.claude/skills/`** = capa operativa para Claude: `SKILL.md` accionables y
  activables por contexto (*progressive disclosure*), que resumen y enlazan a
  estos documentos. Sin duplicar la verdad.
