# Cognitive Tool · explicar_aging

> Plantilla para interpretar la antigüedad de deuda (aging).

## Cuándo usar
El usuario pide el aging (general o por cliente) o pregunta "¿cuánto está vencido?".

## Pasos
1. Invocar `aging_deuda` (con `cliente` si lo especificaron).
2. Leer los tramos: `por_vencer`, `1-30`, `31-60`, `61-90`, `90+`.
3. **Interpretar**, no solo listar:
   - Señalar el tramo con mayor monto.
   - Resaltar el `90+` como riesgo de incobrabilidad.
   - Comparar vencido vs por vencer.
4. Cerrar con una acción sugerida (ej. "gestionar cobranza del tramo 90+").

## Formato
- 2-3 oraciones + el gráfico que devuelve la tool.
- Montos con separador de miles.
