import { makeAssistantToolUI } from "@assistant-ui/react";
import { Card, CardContent } from "@/components/ui/card";
import { Table, THead, TBody, TR, TH, TD } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { fmtMoney, fmtDate } from "@/lib/utils";
import { parseResult } from "./helpers";
import { Loading, Empty } from "./BalanceCard";

interface FacturaRow {
  numero: string;
  cliente: string;
  fecha_venc: string;
  monto_total: string;
  saldo: string;
  estado: string;
}

/** tool: listar_facturas */
export const InvoiceTableUI = makeAssistantToolUI<Record<string, unknown>, string>({
  toolName: "listar_facturas",
  render: ({ result, status }) => {
    if (status.type === "running") return <Loading label="Buscando facturas…" />;
    const data = parseResult<{ facturas: FacturaRow[] }>(result);
    if (!data?.facturas?.length) return <Empty label="No se encontraron facturas." />;
    return (
      <Card className="my-2">
        <CardContent className="pt-3">
          <Table>
            <THead>
              <TR>
                <TH>Factura</TH>
                <TH>Cliente</TH>
                <TH>Vence</TH>
                <TH className="text-right">Total</TH>
                <TH className="text-right">Saldo</TH>
                <TH>Estado</TH>
              </TR>
            </THead>
            <TBody>
              {data.facturas.map((f) => (
                <TR key={f.numero}>
                  <TD className="font-mono text-xs">{f.numero}</TD>
                  <TD>{f.cliente}</TD>
                  <TD>{fmtDate(f.fecha_venc)}</TD>
                  <TD className="text-right">{fmtMoney(f.monto_total)}</TD>
                  <TD className="text-right">{fmtMoney(f.saldo)}</TD>
                  <TD>
                    <Badge estado={f.estado}>{f.estado}</Badge>
                  </TD>
                </TR>
              ))}
            </TBody>
          </Table>
        </CardContent>
      </Card>
    );
  },
});
