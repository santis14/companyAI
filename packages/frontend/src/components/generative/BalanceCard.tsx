import { makeAssistantToolUI } from "@assistant-ui/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { fmtMoney } from "@/lib/utils";
import { parseResult } from "./helpers";

interface SaldoRow {
  razon_social: string;
  moneda: string;
  saldo_pendiente: string;
  limite_credito: string;
}

/** tool: mostrar_saldo_cliente */
export const BalanceCardUI = makeAssistantToolUI<Record<string, unknown>, string>({
  toolName: "mostrar_saldo_cliente",
  render: ({ result, status }) => {
    if (status.type === "running") return <Loading label="Consultando saldo…" />;
    const data = parseResult<{ clientes: SaldoRow[] }>(result);
    if (!data?.clientes?.length) return <Empty label="Sin resultados de saldo." />;
    return (
      <div className="my-2 grid gap-2 sm:grid-cols-2">
        {data.clientes.map((c, i) => (
          <Card key={i}>
            <CardHeader>
              <CardTitle className="text-sm">{c.razon_social}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{fmtMoney(c.saldo_pendiente, c.moneda)}</div>
              <p className="text-xs text-muted-foreground">
                Límite de crédito: {fmtMoney(c.limite_credito, c.moneda)}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  },
});

export function Loading({ label }: { label: string }) {
  return <div className="my-2 animate-pulse text-sm text-muted-foreground">{label}</div>;
}
export function Empty({ label }: { label: string }) {
  return <div className="my-2 text-sm text-muted-foreground">{label}</div>;
}
