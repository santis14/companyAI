-- ════════════════════════════════════════════════════════════════
-- Company AI · esquema v1 (cuentas corrientes) + auth + auditoría
-- ════════════════════════════════════════════════════════════════
-- Se ejecuta automáticamente por el entrypoint de Postgres en el
-- primer arranque del contenedor (/docker-entrypoint-initdb.d).

CREATE EXTENSION IF NOT EXISTS "pgcrypto";   -- gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS "vector";     -- pgvector (memoria semántica futura)

-- ───────────────────────────────────────────────
-- AUTH: roles y usuarios
-- ───────────────────────────────────────────────
CREATE TABLE roles (
    id          SERIAL PRIMARY KEY,
    nombre      TEXT NOT NULL UNIQUE,          -- admin | contador | consulta
    descripcion TEXT
);

CREATE TABLE users (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email         TEXT NOT NULL UNIQUE,
    nombre        TEXT NOT NULL,
    password_hash TEXT NOT NULL,               -- bcrypt
    rol_id        INT NOT NULL REFERENCES roles(id),
    activo        BOOLEAN NOT NULL DEFAULT TRUE,
    creado_en     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_users_email ON users(email);

-- ───────────────────────────────────────────────
-- DOMINIO: cuentas corrientes
-- ───────────────────────────────────────────────
CREATE TABLE clientes (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    razon_social  TEXT NOT NULL,
    cuit          TEXT UNIQUE,
    email         TEXT,
    telefono      TEXT,
    creado_en     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_clientes_razon ON clientes(razon_social);

-- Una cuenta corriente por cliente y moneda
CREATE TABLE cuentas_corrientes (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cliente_id    UUID NOT NULL REFERENCES clientes(id),
    moneda        TEXT NOT NULL DEFAULT 'ARS',
    limite_credito NUMERIC(14,2) NOT NULL DEFAULT 0,
    creado_en     TIMESTAMPTZ NOT NULL DEFAULT now(),
    UNIQUE (cliente_id, moneda)
);

-- Estados de factura: pendiente | parcial | pagada | vencida
CREATE TABLE facturas (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cuenta_id       UUID NOT NULL REFERENCES cuentas_corrientes(id),
    numero          TEXT NOT NULL UNIQUE,            -- ej. "A-0001-00000123"
    fecha_emision   DATE NOT NULL,
    fecha_venc      DATE NOT NULL,
    monto_total     NUMERIC(14,2) NOT NULL CHECK (monto_total >= 0),
    monto_pagado    NUMERIC(14,2) NOT NULL DEFAULT 0 CHECK (monto_pagado >= 0),
    estado          TEXT NOT NULL DEFAULT 'pendiente',
    creado_en       TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_facturas_cuenta ON facturas(cuenta_id);
CREATE INDEX idx_facturas_estado ON facturas(estado);
CREATE INDEX idx_facturas_venc   ON facturas(fecha_venc);

CREATE TABLE pagos (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    factura_id    UUID NOT NULL REFERENCES facturas(id),
    monto         NUMERIC(14,2) NOT NULL CHECK (monto > 0),
    medio         TEXT NOT NULL DEFAULT 'transferencia',  -- transferencia|efectivo|cheque
    fecha         DATE NOT NULL DEFAULT CURRENT_DATE,
    registrado_por UUID REFERENCES users(id),
    creado_en     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_pagos_factura ON pagos(factura_id);

-- Libro de movimientos de la cuenta corriente (debe/haber)
CREATE TABLE movimientos (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cuenta_id     UUID NOT NULL REFERENCES cuentas_corrientes(id),
    factura_id    UUID REFERENCES facturas(id),
    pago_id       UUID REFERENCES pagos(id),
    tipo          TEXT NOT NULL,                 -- debito (factura) | credito (pago)
    monto         NUMERIC(14,2) NOT NULL,
    descripcion   TEXT,
    fecha         DATE NOT NULL DEFAULT CURRENT_DATE,
    creado_en     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_mov_cuenta ON movimientos(cuenta_id);

-- ───────────────────────────────────────────────
-- AUDITORÍA: toda escritura disparada por el agente
-- ───────────────────────────────────────────────
CREATE TABLE audit_log (
    id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id       UUID REFERENCES users(id),
    actor         TEXT NOT NULL DEFAULT 'agent',  -- agent | system
    accion        TEXT NOT NULL,                  -- ej. "registrar_pago"
    entidad       TEXT,                           -- tabla afectada
    entidad_id    UUID,
    payload       JSONB,                          -- detalle de la operación
    thread_id     TEXT,                           -- thread de LangGraph
    creado_en     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_audit_creado ON audit_log(creado_en);

-- ───────────────────────────────────────────────
-- VISTAS de apoyo para los agentes (lectura)
-- ───────────────────────────────────────────────

-- Saldo por cliente: suma de saldos pendientes de sus facturas
CREATE VIEW v_saldo_cliente AS
SELECT  c.id                               AS cliente_id,
        c.razon_social,
        cc.id                              AS cuenta_id,
        cc.moneda,
        COALESCE(SUM(f.monto_total - f.monto_pagado), 0) AS saldo_pendiente,
        cc.limite_credito
FROM clientes c
JOIN cuentas_corrientes cc ON cc.cliente_id = c.id
LEFT JOIN facturas f ON f.cuenta_id = cc.id AND f.estado <> 'pagada'
GROUP BY c.id, c.razon_social, cc.id, cc.moneda, cc.limite_credito;

-- Aging de deuda: buckets de antigüedad sobre facturas con saldo
CREATE VIEW v_aging_facturas AS
SELECT  cc.cliente_id,
        f.id          AS factura_id,
        f.numero,
        f.fecha_venc,
        (f.monto_total - f.monto_pagado) AS saldo,
        CASE
            WHEN f.fecha_venc >= CURRENT_DATE THEN 'por_vencer'
            WHEN CURRENT_DATE - f.fecha_venc BETWEEN 1 AND 30  THEN '1-30'
            WHEN CURRENT_DATE - f.fecha_venc BETWEEN 31 AND 60 THEN '31-60'
            WHEN CURRENT_DATE - f.fecha_venc BETWEEN 61 AND 90 THEN '61-90'
            ELSE '90+'
        END AS bucket
FROM facturas f
JOIN cuentas_corrientes cc ON cc.id = f.cuenta_id
WHERE (f.monto_total - f.monto_pagado) > 0;
