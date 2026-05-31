---
name: generative-ui-tool
description: >
  Cómo crear o modificar una tool del agente que renderiza un componente visual
  en el chat (Generative UI) en Company AI. Usar cuando se agregue una capacidad
  que deba mostrarse como tarjeta, tabla, gráfico o timeline (no solo texto), o
  al diseñar el contrato entre una tool de LangGraph y un componente React.
  Cubre el contrato tool→componente, el formato de salida y el registro de UI.
---

# Generative UI · contrato tool → componente

Cada tool curada devuelve **datos estructurados**; el frontend mapea su
`toolName` a un componente shadcn que los renderiza.

## Contrato

**Backend** ([tools.ts](../../../packages/backend/src/agents/cuentas-corrientes/tools.ts)):
la tool devuelve un JSON string con un campo `component` + el payload.

```ts
export const mostrarSaldoCliente = tool(
  async ({ cliente }) => {
    const rows = await runSql(`SELECT ... WHERE razon_social ILIKE '%${q(cliente)}%'`);
    return JSON.stringify({ component: "BalanceCard", clientes: rows });
  },
  {
    name: "mostrar_saldo_cliente",           // ← debe matchear el toolName del UI
    description: "Muestra el saldo... Renderiza una tarjeta.",
    schema: z.object({ cliente: z.string() }),
  },
);
```

**Frontend** (`components/generative/<Componente>.tsx`): registrar con
`makeAssistantToolUI` el MISMO `toolName`:

```tsx
export const BalanceCardUI = makeAssistantToolUI<Record<string, unknown>, string>({
  toolName: "mostrar_saldo_cliente",
  render: ({ result, status }) => {
    if (status.type === "running") return <Loading label="Consultando saldo…" />;
    const data = parseResult<{ clientes: SaldoRow[] }>(result);  // result es string JSON
    if (!data?.clientes?.length) return <Empty label="Sin resultados." />;
    return /* ...card shadcn... */;
  },
});
```

Y montarlo en [generative/index.tsx](../../../packages/frontend/src/components/generative/index.tsx)
dentro de `<GenerativeTools/>`.

## Reglas

1. **Nombre exacto:** `tool.name` (backend) === `toolName` (frontend). Si no
   coinciden, el componente no se renderiza.
2. **`result` llega como string:** parsearlo con `parseResult()`
   ([helpers.ts](../../../packages/frontend/src/components/generative/helpers.ts)).
3. **Manejar 3 estados:** `running` (loading), vacío, y con datos.
4. **No repetir en texto** lo que ya muestra el componente (token economy): el
   agente comenta/insight, el componente muestra los números.
5. **Descripción de la tool = trigger:** redactá la `description` pensando cuándo
   el LLM debe elegir esta tool (igual que una skill: clara y orientada a uso).

## Tool design (principios)

- **Consolidá superficies:** una tool por intención clara; evitá 10 tools que se
  pisan. Menos tools bien descritas → mejor selección del modelo.
- **Schema acotado (Zod):** entradas tipadas reducen errores y SQL inseguro.
- **Salida de alto señal:** devolvé solo las columnas que el componente usa;
  nunca `SELECT *` hacia el modelo.

## Componentes existentes (referencia)
BalanceCard, InvoiceTable, AgingChart (recharts), StatementTimeline,
PaymentConfirm/PaymentResult — en `components/generative/`.

## Referencias
- `context-engineering/60_protocols/query_protocol.md` (formato de salida)
- Skill `mcp-postgres-queries`, skill `safe-db-writes` (si la tool escribe)
