import { tool } from "@langchain/core/tools";
import { interrupt, type LangGraphRunnableConfig } from "@langchain/langgraph";
import { z } from "zod";
import { runSql } from "../../mcp/client.js";
import { audit } from "../../shared/db.js";
import { puedeEscribir, type AuthUser } from "../../shared/types.js";

/** Escapa comillas simples para interpolar en SQL (las tools son acotadas y parametrizadas por forma). */
const q = (s: string) => s.replace(/'/g, "''");

function getUser(config: LangGraphRunnableConfig): AuthUser | null {
  return (config.configurable?.user as AuthUser | undefined) ?? null;
}

// ──────────────────────────────────────────────────────────────
// LECTURAS → Generative UI
// Cada tool devuelve datos estructurados que el frontend mapea a un
// componente shadcn registrado con makeAssistantToolUI(toolName).
// ──────────────────────────────────────────────────────────────

export const mostrarSaldoCliente = tool(
  async ({ cliente }) => {
    const rows = await runSql<{
      cliente_id: string;
      razon_social: string;
      cuenta_id: string;
      moneda: string;
      saldo_pendiente: string;
      limite_credito: string;
    }>(
      `SELECT cliente_id, razon_social, cuenta_id, moneda, saldo_pendiente, limite_credito
       FROM v_saldo_cliente
       WHERE razon_social ILIKE '%${q(cliente)}%'
       ORDER BY razon_social LIMIT 5`,
    );
    return JSON.stringify({ component: "BalanceCard", clientes: rows });
  },
  {
    name: "mostrar_saldo_cliente",
    description:
      "Muestra el saldo de cuenta corriente de un cliente (por nombre/razón social). Renderiza una tarjeta de saldo.",
    schema: z.object({
      cliente: z.string().describe("Nombre o razón social del cliente"),
    }),
  },
);

export const listarFacturas = tool(
  async ({ cliente, estado }) => {
    const filtros: string[] = ["(f.monto_total - f.monto_pagado) >= 0"];
    if (cliente) filtros.push(`c.razon_social ILIKE '%${q(cliente)}%'`);
    if (estado) filtros.push(`f.estado = '${q(estado)}'`);
    const rows = await runSql(
      `SELECT f.numero, c.razon_social AS cliente, f.fecha_emision, f.fecha_venc,
              f.monto_total, f.monto_pagado,
              (f.monto_total - f.monto_pagado) AS saldo, f.estado
       FROM facturas f
       JOIN cuentas_corrientes cc ON cc.id = f.cuenta_id
       JOIN clientes c ON c.id = cc.cliente_id
       WHERE ${filtros.join(" AND ")}
       ORDER BY f.fecha_venc ASC LIMIT 50`,
    );
    return JSON.stringify({ component: "InvoiceTable", facturas: rows });
  },
  {
    name: "listar_facturas",
    description:
      "Lista facturas con filtros opcionales por cliente y estado (pendiente|parcial|pagada|vencida). Renderiza una tabla.",
    schema: z.object({
      cliente: z.string().optional().describe("Filtrar por cliente (opcional)"),
      estado: z
        .enum(["pendiente", "parcial", "pagada", "vencida"])
        .optional()
        .describe("Filtrar por estado (opcional)"),
    }),
  },
);

export const agingDeuda = tool(
  async ({ cliente }) => {
    const where = cliente
      ? `WHERE c.razon_social ILIKE '%${q(cliente)}%'`
      : "";
    const rows = await runSql(
      `SELECT v.bucket, COUNT(*)::int AS cantidad, COALESCE(SUM(v.saldo),0) AS total
       FROM v_aging_facturas v
       JOIN clientes c ON c.id = v.cliente_id
       ${where}
       GROUP BY v.bucket
       ORDER BY CASE v.bucket
         WHEN 'por_vencer' THEN 0 WHEN '1-30' THEN 1 WHEN '31-60' THEN 2
         WHEN '61-90' THEN 3 ELSE 4 END`,
    );
    return JSON.stringify({ component: "AgingChart", buckets: rows });
  },
  {
    name: "aging_deuda",
    description:
      "Antigüedad de deuda (aging) por tramos de vencimiento, opcionalmente filtrada por cliente. Renderiza un gráfico de barras.",
    schema: z.object({
      cliente: z.string().optional().describe("Filtrar por cliente (opcional)"),
    }),
  },
);

export const estadoDeCuenta = tool(
  async ({ cliente }) => {
    const rows = await runSql(
      `SELECT m.fecha, m.tipo, m.monto, m.descripcion
       FROM movimientos m
       JOIN cuentas_corrientes cc ON cc.id = m.cuenta_id
       JOIN clientes c ON c.id = cc.cliente_id
       WHERE c.razon_social ILIKE '%${q(cliente)}%'
       ORDER BY m.fecha ASC, m.creado_en ASC LIMIT 100`,
    );
    return JSON.stringify({ component: "StatementTimeline", cliente, movimientos: rows });
  },
  {
    name: "estado_de_cuenta",
    description:
      "Estado de cuenta (movimientos débito/crédito) de un cliente. Renderiza una línea de tiempo.",
    schema: z.object({
      cliente: z.string().describe("Nombre o razón social del cliente"),
    }),
  },
);

// ──────────────────────────────────────────────────────────────
// ESCRITURA → Human-in-the-loop (interrupt) + rol + auditoría
// ──────────────────────────────────────────────────────────────

export const registrarPago = tool(
  async ({ factura_numero, monto, medio }, config: LangGraphRunnableConfig) => {
    const user = getUser(config);
    if (!user) return JSON.stringify({ ok: false, error: "Sin usuario autenticado." });
    if (!puedeEscribir(user.rol)) {
      return JSON.stringify({
        ok: false,
        error: `El rol "${user.rol}" no tiene permisos para registrar pagos.`,
      });
    }

    // 1) Buscar la factura y su saldo (lectura por MCP)
    const [factura] = await runSql<{
      id: string;
      numero: string;
      monto_total: string;
      monto_pagado: string;
      saldo: string;
      cuenta_id: string;
    }>(
      `SELECT id, numero, monto_total, monto_pagado,
              (monto_total - monto_pagado) AS saldo, cuenta_id
       FROM facturas WHERE numero = '${q(factura_numero)}' LIMIT 1`,
    );
    if (!factura) {
      return JSON.stringify({ ok: false, error: `No existe la factura ${factura_numero}.` });
    }
    if (monto > Number(factura.saldo)) {
      return JSON.stringify({
        ok: false,
        error: `El monto (${monto}) supera el saldo pendiente (${factura.saldo}).`,
      });
    }

    // 2) HITL: pedir confirmación humana antes de escribir
    const decision = interrupt({
      type: "confirmar_pago",
      component: "PaymentConfirm",
      factura: factura.numero,
      saldo_actual: Number(factura.saldo),
      monto,
      medio,
      solicitado_por: user.email,
    }) as { approved?: boolean } | boolean;

    const approved = typeof decision === "boolean" ? decision : decision?.approved === true;
    if (!approved) {
      return JSON.stringify({ ok: false, cancelado: true, mensaje: "Pago cancelado por el usuario." });
    }

    // 3) Ejecutar la escritura (por MCP) + movimiento
    const nuevoPagado = Number(factura.monto_pagado) + monto;
    const nuevoEstado =
      nuevoPagado >= Number(factura.monto_total) ? "pagada" : "parcial";

    await runSql(
      `INSERT INTO pagos (factura_id, monto, medio, registrado_por)
       VALUES ('${factura.id}', ${monto}, '${q(medio)}', '${user.id}')`,
    );
    await runSql(
      `UPDATE facturas SET monto_pagado = ${nuevoPagado}, estado = '${nuevoEstado}'
       WHERE id = '${factura.id}'`,
    );
    await runSql(
      `INSERT INTO movimientos (cuenta_id, factura_id, tipo, monto, descripcion)
       VALUES ('${factura.cuenta_id}', '${factura.id}', 'credito', ${monto}, 'Pago factura ${q(factura.numero)}')`,
    );

    // 4) Auditoría (canal interno del servidor)
    await audit({
      userId: user.id,
      accion: "registrar_pago",
      entidad: "facturas",
      entidadId: factura.id,
      payload: { factura: factura.numero, monto, medio, nuevoEstado },
      threadId: (config.configurable?.thread_id as string) ?? null,
    });

    return JSON.stringify({
      ok: true,
      component: "PaymentResult",
      factura: factura.numero,
      monto,
      nuevo_estado: nuevoEstado,
      saldo_restante: Number(factura.monto_total) - nuevoPagado,
    });
  },
  {
    name: "registrar_pago",
    description:
      "Registra un pago sobre una factura. ESCRITURA: requiere confirmación humana y rol admin/contador.",
    schema: z.object({
      factura_numero: z.string().describe("Número de factura, ej. A-0001-00000102"),
      monto: z.number().positive().describe("Monto del pago"),
      medio: z
        .enum(["transferencia", "efectivo", "cheque"])
        .default("transferencia")
        .describe("Medio de pago"),
    }),
  },
);

/** Tools curadas del módulo cuentas-corrientes. */
export const cuentasCorrientesTools = [
  mostrarSaldoCliente,
  listarFacturas,
  agingDeuda,
  estadoDeCuenta,
  registrarPago,
];
