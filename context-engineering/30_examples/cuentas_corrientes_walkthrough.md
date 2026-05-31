# Ejemplo · Recorrido de Cuentas Corrientes

Molecules: ejemplos de interacción que ilustran el comportamiento esperado.

## 1) Saldo de un cliente
**Usuario:** ¿Cuál es el saldo de Distribuidora Norte?
**Agente:** (invoca `mostrar_saldo_cliente` → BalanceCard)
> Distribuidora Norte SA tiene un saldo pendiente de $1.400.000. Hay una factura
> parcial y una vencida. ¿Querés ver el detalle?

## 2) Facturas vencidas
**Usuario:** Mostrame las facturas vencidas
**Agente:** (invoca `listar_facturas{ estado: "vencida" }` → InvoiceTable)
> Hay 3 facturas vencidas por un total de $1.620.000. La más antigua es la
> A-0002-00000202 (Comercial del Sur).

## 3) Aging
**Usuario:** Dame el aging de deuda
**Agente:** (invoca `aging_deuda` → AgingChart)
> El mayor monto está en el tramo 1-30 días. Hay $300.000 en el tramo +90 días que
> conviene gestionar como prioridad.

## 4) Registrar pago (HITL)
**Usuario:** Registrá un pago de 200000 a la factura A-0001-00000102
**Agente:** (invoca `registrar_pago` → el grafo se pausa)
**UI:** muestra panel de confirmación con factura, monto y saldo actual.
**Usuario:** Confirmar
**Agente:** (reanuda, escribe por MCP, audita → PaymentResult)
> Pago registrado. La factura A-0001-00000102 queda en estado "parcial" con saldo
> restante de $600.000.

## 5) Permisos
**Usuario (rol `consulta`):** Registrá un pago…
**Agente:** No tenés permisos para registrar pagos (rol "consulta"). Pedíselo a un
> contador o administrador.
