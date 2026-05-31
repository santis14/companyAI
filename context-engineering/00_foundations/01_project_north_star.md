# 01 · North Star del proyecto

## Misión

Dar al equipo de administración y finanzas un **asistente conversacional** que
responda con precisión sobre las **cuentas corrientes** (saldos, facturas, pagos,
aging) y que ejecute operaciones acotadas (registrar pagos) **de forma segura y
auditada**, mostrando los datos como **componentes visuales** (Generative UI).

## Alcance v1 (atoms → organs)

- **Lectura:** saldo por cliente, listado de facturas (con filtros), aging de deuda,
  estado de cuenta (movimientos).
- **Escritura:** registrar pago (con confirmación humana + control de rol + auditoría).
- **Fuera de v1:** otros módulos (tesorería, compras, RRHH), reporting avanzado,
  conciliación automática masiva.

## Usuarios y roles

| Rol | Puede |
|-----|-------|
| `admin` | Todo (lectura + escritura) |
| `contador` | Lectura + registrar pagos |
| `consulta` | Solo lectura |

## Principios de producto

- **Precisión sobre fluidez:** nunca inventar cifras; si una tool no trae datos,
  decirlo explícitamente.
- **Seguridad por defecto:** toda escritura pasa por Human-in-the-Loop y queda en
  `audit_log`.
- **Visual:** las respuestas con datos se renderizan como tarjetas/tablas/gráficos.
- **Modular:** el núcleo no cambia al sumar módulos; cada dominio aporta su subgrafo.

## Métricas de éxito

Ver [../40_reference/eval_metrics.md](../40_reference/eval_metrics.md): exactitud de
respuestas, % de escrituras auditadas (debe ser 100%), latencia P50/P95 y tokens por
turno medidos en LangSmith.
