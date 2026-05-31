# Cognitive Tool · conciliar_pagos

> Plantilla para registrar un pago de forma segura (escritura con HITL).

## Cuándo usar
El usuario quiere imputar un pago a una factura.

## Pasos
1. **Verificar rol:** si el usuario es `consulta`, explicar que no tiene permiso y
   ofrecer derivarlo a un `contador`/`admin`. No continuar.
2. **Identificar la factura** por número. Si solo dan cliente + monto, listar las
   facturas con saldo y pedir confirmación de cuál.
3. **Validar monto:** no puede superar el saldo pendiente. Si lo supera, avisar.
4. **Invocar `registrar_pago`** con `factura_numero`, `monto`, `medio`.
   - El sistema **pausará** para confirmación humana (HITL). No asumir el resultado.
5. **Tras la confirmación:** comunicar el nuevo estado y saldo restante que devuelve
   la tool. Si fue cancelado, decirlo sin reintentar automáticamente.

## Restricciones
- Nunca registrar más de un pago por turno sin confirmación explícita.
- Toda escritura queda en `audit_log` (no es necesario mencionarlo salvo que pregunten).
