-- ════════════════════════════════════════════════════════════════
-- Company AI · datos de prueba (seed)
-- ════════════════════════════════════════════════════════════════
-- Las contraseñas se hashean con bcrypt vía pgcrypto crypt('...', gen_salt('bf')),
-- compatible con la verificación de bcryptjs en el backend.

-- ── Roles ──
INSERT INTO roles (nombre, descripcion) VALUES
  ('admin',    'Acceso total, incluye escrituras y gestión de usuarios'),
  ('contador', 'Puede consultar y registrar pagos / movimientos'),
  ('consulta', 'Solo lectura (consultas y reportes)');

-- ── Usuarios (password en texto plano para demo) ──
--   admin@company.local    / admin123
--   contador@company.local / contador123
--   consulta@company.local / consulta123
INSERT INTO users (email, nombre, password_hash, rol_id)
SELECT 'admin@company.local', 'Administrador', crypt('admin123', gen_salt('bf')), id FROM roles WHERE nombre='admin';
INSERT INTO users (email, nombre, password_hash, rol_id)
SELECT 'contador@company.local', 'Contador Demo', crypt('contador123', gen_salt('bf')), id FROM roles WHERE nombre='contador';
INSERT INTO users (email, nombre, password_hash, rol_id)
SELECT 'consulta@company.local', 'Consulta Demo', crypt('consulta123', gen_salt('bf')), id FROM roles WHERE nombre='consulta';

-- ── Clientes ──
INSERT INTO clientes (id, razon_social, cuit, email, telefono) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Distribuidora Norte SA',  '30-11111111-1', 'pagos@dnorte.com',   '+54 11 4000-1111'),
  ('22222222-2222-2222-2222-222222222222', 'Comercial del Sur SRL',   '30-22222222-2', 'admin@comsur.com',   '+54 11 4000-2222'),
  ('33333333-3333-3333-3333-333333333333', 'Logística Andina SA',     '30-33333333-3', 'cuentas@andina.com', '+54 11 4000-3333'),
  ('44444444-4444-4444-4444-444444444444', 'Tecno Insumos SRL',       '30-44444444-4', 'finanzas@tecno.com', '+54 11 4000-4444');

-- ── Cuentas corrientes (una por cliente, ARS) ──
INSERT INTO cuentas_corrientes (id, cliente_id, moneda, limite_credito) VALUES
  ('aaaa0001-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'ARS', 5000000),
  ('aaaa0002-0000-0000-0000-000000000002', '22222222-2222-2222-2222-222222222222', 'ARS', 2000000),
  ('aaaa0003-0000-0000-0000-000000000003', '33333333-3333-3333-3333-333333333333', 'ARS', 3000000),
  ('aaaa0004-0000-0000-0000-000000000004', '44444444-4444-4444-4444-444444444444', 'ARS', 1000000);

-- ── Facturas ── (fechas relativas a ~mayo 2026)
-- Distribuidora Norte: una pagada, una parcial, una vencida
INSERT INTO facturas (id, cuenta_id, numero, fecha_emision, fecha_venc, monto_total, monto_pagado, estado) VALUES
  ('ffff0001-0000-0000-0000-000000000001', 'aaaa0001-0000-0000-0000-000000000001', 'A-0001-00000101', '2026-02-10', '2026-03-12', 850000.00, 850000.00, 'pagada'),
  ('ffff0002-0000-0000-0000-000000000002', 'aaaa0001-0000-0000-0000-000000000001', 'A-0001-00000102', '2026-03-15', '2026-04-14', 1200000.00, 400000.00, 'parcial'),
  ('ffff0003-0000-0000-0000-000000000003', 'aaaa0001-0000-0000-0000-000000000001', 'A-0001-00000103', '2026-03-01', '2026-03-31', 600000.00, 0.00, 'vencida'),

-- Comercial del Sur: una pendiente por vencer, una muy vencida (90+)
  ('ffff0004-0000-0000-0000-000000000004', 'aaaa0002-0000-0000-0000-000000000002', 'A-0002-00000201', '2026-05-05', '2026-06-04', 450000.00, 0.00, 'pendiente'),
  ('ffff0005-0000-0000-0000-000000000005', 'aaaa0002-0000-0000-0000-000000000002', 'A-0002-00000202', '2026-01-10', '2026-02-09', 300000.00, 0.00, 'vencida'),

-- Logística Andina: dos pendientes
  ('ffff0006-0000-0000-0000-000000000006', 'aaaa0003-0000-0000-0000-000000000003', 'A-0003-00000301', '2026-05-01', '2026-05-31', 980000.00, 0.00, 'pendiente'),
  ('ffff0007-0000-0000-0000-000000000007', 'aaaa0003-0000-0000-0000-000000000003', 'A-0003-00000302', '2026-04-20', '2026-05-20', 720000.00, 0.00, 'vencida'),

-- Tecno Insumos: una pagada
  ('ffff0008-0000-0000-0000-000000000008', 'aaaa0004-0000-0000-0000-000000000004', 'A-0004-00000401', '2026-04-01', '2026-05-01', 250000.00, 250000.00, 'pagada');

-- ── Pagos registrados ──
INSERT INTO pagos (id, factura_id, monto, medio, fecha) VALUES
  ('0a0a0001-0000-0000-0000-000000000001', 'ffff0001-0000-0000-0000-000000000001', 850000.00, 'transferencia', '2026-03-10'),
  ('0a0a0002-0000-0000-0000-000000000002', 'ffff0002-0000-0000-0000-000000000002', 400000.00, 'transferencia', '2026-04-02'),
  ('0a0a0008-0000-0000-0000-000000000008', 'ffff0008-0000-0000-0000-000000000008', 250000.00, 'efectivo',      '2026-04-28');

-- ── Movimientos (débito = factura emitida, crédito = pago) ──
-- Débitos por cada factura
INSERT INTO movimientos (cuenta_id, factura_id, tipo, monto, descripcion, fecha)
SELECT cuenta_id, id, 'debito', monto_total, 'Emisión factura ' || numero, fecha_emision FROM facturas;
-- Créditos por cada pago
INSERT INTO movimientos (cuenta_id, factura_id, pago_id, tipo, monto, descripcion, fecha)
SELECT f.cuenta_id, p.factura_id, p.id, 'credito', p.monto, 'Pago factura ' || f.numero, p.fecha
FROM pagos p JOIN facturas f ON f.id = p.factura_id;
