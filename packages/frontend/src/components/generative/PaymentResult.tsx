import { makeAssistantToolUI } from "@assistant-ui/react";
import { CheckCircle2, XCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { fmtMoney } from "@/lib/utils";
import { parseResult } from "./helpers";
import { Loading } from "./BalanceCard";

interface PagoResult {
  ok: boolean;
  error?: string;
  cancelado?: boolean;
  mensaje?: string;
  factura?: string;
  monto?: number;
  nuevo_estado?: string;
  saldo_restante?: number;
}

/** tool: registrar_pago (resultado final tras el HITL) */
export const PaymentResultUI = makeAssistantToolUI<Record<string, unknown>, string>({
  toolName: "registrar_pago",
  render: ({ result, status }) => {
    if (status.type === "running") return <Loading label="Procesando pago…" />;
    const data = parseResult<PagoResult>(result);
    if (!data) return null;

    if (!data.ok) {
      return (
        <Card className="my-2 border-amber-300">
          <CardContent className="flex items-center gap-2 pt-3 text-sm">
            <XCircle className="h-4 w-4 text-amber-600" />
            {data.error ?? data.mensaje ?? "El pago no se registró."}
          </CardContent>
        </Card>
      );
    }
    return (
      <Card className="my-2 border-green-300">
        <CardContent className="pt-3 text-sm">
          <div className="flex items-center gap-2 font-medium text-green-700">
            <CheckCircle2 className="h-4 w-4" /> Pago registrado
          </div>
          <p className="mt-1">
            Factura <span className="font-mono">{data.factura}</span> · {fmtMoney(data.monto ?? 0)} ·
            estado: <strong>{data.nuevo_estado}</strong>
          </p>
          <p className="text-xs text-muted-foreground">
            Saldo restante: {fmtMoney(data.saldo_restante ?? 0)}
          </p>
        </CardContent>
      </Card>
    );
  },
});
