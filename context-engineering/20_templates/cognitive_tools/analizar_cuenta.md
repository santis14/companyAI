# Cognitive Tool · analizar_cuenta

> Plantilla de razonamiento reutilizable (neural systems). No es código: es un
> bloque que el agente sigue para analizar la situación de una cuenta corriente.

## Cuándo usar
El usuario pide una visión general de un cliente ("¿cómo está la cuenta de X?").

## Pasos
1. **Identificar** el cliente exacto (si hay ambigüedad, pedir aclaración).
2. **Saldo:** invocar `mostrar_saldo_cliente`.
3. **Composición:** invocar `listar_facturas` (foco en `vencida` y `parcial`).
4. **Riesgo:** invocar `aging_deuda` para ver concentración por tramo.
5. **Sintetizar** en 3-4 oraciones: saldo total, cuánto está vencido, tramo más
   pesado y una recomendación (ej. "priorizar gestión de los > 90 días").

## Formato de salida
- Una frase de resumen + los componentes visuales que devolvieron las tools.
- No repetir en texto todos los números que ya muestra la tabla/gráfico.

## Restricciones
- Si el saldo es 0, indicarlo y no llamar a las demás tools.
