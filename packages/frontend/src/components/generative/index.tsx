import { BalanceCardUI } from "./BalanceCard";
import { InvoiceTableUI } from "./InvoiceTable";
import { AgingChartUI } from "./AgingChart";
import { StatementTimelineUI } from "./StatementTimeline";
import { PaymentResultUI } from "./PaymentResult";

/**
 * Monta todas las tool UIs (Generative UI). Se renderiza una vez dentro del
 * AssistantRuntimeProvider; cada componente se auto-registra por toolName.
 * Para sumar un módulo nuevo, agregá acá sus tool UIs.
 */
export function GenerativeTools() {
  return (
    <>
      <BalanceCardUI />
      <InvoiceTableUI />
      <AgingChartUI />
      <StatementTimelineUI />
      <PaymentResultUI />
    </>
  );
}
