---
name: safe-db-writes
description: >
  Patrón obligatorio para tools que MODIFICAN la base de datos en Company AI
  (registrar pagos, asientos, notas de crédito, etc.). Usar siempre que se cree
  o revise una operación de escritura disparada por el agente. Cubre el
  Human-in-the-Loop (interrupt de LangGraph), el chequeo de rol y el registro en
  audit_log. Las escrituras nunca deben ejecutarse sin confirmación.
---

# Escrituras seguras a la base de datos

Toda escritura disparada por el LLM debe cumplir, **en este orden**:
**rol → validación de negocio → HITL → escritura → auditoría.**

## Plantilla (basada en `registrar_pago`)

Ver [tools.ts](../../../packages/backend/src/agents/cuentas-corrientes/tools.ts).

```ts
export const registrarPago = tool(
  async ({ factura_numero, monto, medio }, config) => {
    const user = getUser(config);                          // del JWT, vía config.configurable
    // 1) ROL
    if (!user) return JSON.stringify({ ok: false, error: "Sin usuario." });
    if (!puedeEscribir(user.rol))                          // admin | contador
      return JSON.stringify({ ok: false, error: `Rol "${user.rol}" sin permiso.` });

    // 2) VALIDACIÓN DE NEGOCIO (leer estado actual por MCP)
    const [factura] = await runSql(`SELECT ... WHERE numero = '${q(factura_numero)}'`);
    if (!factura) return JSON.stringify({ ok: false, error: "Factura inexistente." });
    if (monto > Number(factura.saldo))
      return JSON.stringify({ ok: false, error: "Monto supera el saldo." });

    // 3) HITL: pausa hasta confirmación humana
    const decision = interrupt({
      type: "confirmar_pago", component: "PaymentConfirm",
      factura: factura.numero, monto, saldo_actual: Number(factura.saldo),
      solicitado_por: user.email,
    }) as { approved?: boolean };
    if (decision?.approved !== true)
      return JSON.stringify({ ok: false, cancelado: true });

    // 4) ESCRITURA (por MCP)
    await runSql(`INSERT INTO pagos ...`);
    await runSql(`UPDATE facturas SET ...`);
    await runSql(`INSERT INTO movimientos ...`);

    // 5) AUDITORÍA (canal interno del servidor, no MCP)
    await audit({ userId: user.id, accion: "registrar_pago",
      entidad: "facturas", entidadId: factura.id,
      payload: { factura: factura.numero, monto, medio },
      threadId: config.configurable?.thread_id });

    return JSON.stringify({ ok: true, component: "PaymentResult", /* ... */ });
  },
  { name: "registrar_pago", description: "ESCRITURA: requiere confirmación y rol.",
    schema: z.object({ factura_numero: z.string(), monto: z.number().positive(),
      medio: z.enum(["transferencia","efectivo","cheque"]).default("transferencia") }) },
);
```

## Frontend (HITL)

El `interrupt` se emite por SSE como `{ type: "interrupt", value }`
([chat/routes.ts](../../../packages/backend/src/chat/routes.ts)). El runtime lo
expone como `pending` y muestra `PaymentConfirm`; al confirmar/cancelar llama
`resolveInterrupt(approved)` que reanuda el grafo con `Command({ resume })`
([runtime.tsx](../../../packages/frontend/src/lib/runtime.tsx)).

## Reglas no negociables

1. **Nunca** escribir sin pasar por `interrupt()`.
2. **Siempre** chequear `puedeEscribir(rol)` antes de la validación pesada.
3. **Siempre** dejar fila en `audit_log` (la tabla existe en el schema).
4. **Validar contra el estado real** leído en el mismo turno (no confiar en el
   historial del chat).
5. El prompt del agente debe instruir a confirmar datos con el usuario antes de
   invocar la tool (ver `prompts.ts`).

## Referencias
- `context-engineering/60_protocols/query_protocol.md` (sección escrituras)
- Cognitive tool: `context-engineering/20_templates/cognitive_tools/conciliar_pagos.md`
