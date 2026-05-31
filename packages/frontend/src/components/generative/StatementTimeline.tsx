import { makeAssistantToolUI } from "@assistant-ui/react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { fmtMoney, fmtDate } from "@/lib/utils";
import { parseResult } from "./helpers";
import { Loading, Empty } from "./BalanceCard";

interface Mov {
  fecha: string;
  tipo: "debito" | "credito";
  monto: string;
  descripcion: string;
}

/** tool: estado_de_cuenta */
export const StatementTimelineUI = makeAssistantToolUI<Record<string, unknown>, string>({
  toolName: "estado_de_cuenta",
  render: ({ result, status }) => {
    if (status.type === "running") return <Loading label="Armando estado de cuenta…" />;
    const data = parseResult<{ cliente: string; movimientos: Mov[] }>(result);
    if (!data?.movimientos?.length) return <Empty label="Sin movimientos." />;
    return (
      <Card className="my-2">
        <CardHeader>
          <CardTitle className="text-sm">Estado de cuenta · {data.cliente}</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {data.movimientos.map((m, i) => (
              <li key={i} className="flex items-center gap-3 text-sm">
                <span
                  className={`h-2 w-2 rounded-full ${
                    m.tipo === "credito" ? "bg-green-500" : "bg-red-500"
                  }`}
                />
                <span className="w-24 text-xs text-muted-foreground">{fmtDate(m.fecha)}</span>
                <span className="flex-1">{m.descripcion}</span>
                <span className={m.tipo === "credito" ? "text-green-700" : "text-red-700"}>
                  {m.tipo === "credito" ? "+" : "−"}
                  {fmtMoney(m.monto)}
                </span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    );
  },
});
