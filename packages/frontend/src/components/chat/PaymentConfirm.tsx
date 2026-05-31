import { AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { fmtMoney } from "@/lib/utils";

interface Props {
  value: Record<string, unknown>;
  onResolve: (approved: boolean) => void;
}

/**
 * Panel de Human-in-the-loop: aparece cuando el grafo se pausa en un interrupt
 * de `registrar_pago`. Confirmar reanuda la escritura; cancelar la aborta.
 */
export function PaymentConfirm({ value, onResolve }: Props) {
  return (
    <Card className="m-3 border-amber-400 bg-amber-50">
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-sm text-amber-800">
          <AlertTriangle className="h-4 w-4" /> Confirmar registro de pago
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <p>
          Factura <span className="font-mono">{String(value.factura)}</span>
        </p>
        <p>
          Monto: <strong>{fmtMoney(Number(value.monto))}</strong> ({String(value.medio)})
        </p>
        <p className="text-xs text-muted-foreground">
          Saldo actual: {fmtMoney(Number(value.saldo_actual))} · Solicitado por{" "}
          {String(value.solicitado_por)}
        </p>
        <div className="flex gap-2 pt-1">
          <Button size="sm" onClick={() => onResolve(true)}>
            Confirmar pago
          </Button>
          <Button size="sm" variant="outline" onClick={() => onResolve(false)}>
            Cancelar
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
