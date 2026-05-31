# Agente · Supervisor (organ)

## Rol
Punto de entrada del sistema. Enruta cada turno al **módulo** correcto e inyecta el
contexto del usuario (rol) antes de delegar.

## Implementación
`packages/backend/src/agents/supervisor.ts`

```
START → router → [subgrafo del módulo] → END
```

- **router:** decide el módulo con `routeByKeywords` (extensible a clasificación con
  LLM) y agrega un `SystemMessage` con el usuario/rol actual.
- **módulos:** se agregan como **nodos subgrafo** (ver `modules/registry.ts`), de modo
  que los `interrupt()` (HITL) de sus tools se propagan al checkpointer superior.
- **checkpointer:** `PostgresSaver` (memoria de thread).

## Ruteo (v1)
Un solo módulo (`cuentas-corrientes`); el router cae a `DEFAULT_MODULE` si no hay
coincidencia de keywords.

## Extender
Para sumar un módulo: implementar `ModuleDef` y registrarlo en `modules/registry.ts`.
El supervisor **no se modifica**.

## Métricas
- Acierto de ruteo (cuando haya >1 módulo): dataset de intención → módulo esperado.
