// ============================================================
//  tests/casona.test.js
//  PRUEBAS DE CAJA NEGRA — Sistema Casona Santa Rosa
//  Framework: Jest  |  Tipo: Black Box Testing
//
//  Cada test verifica ENTRADAS y SALIDAS sin importar
//  la implementación interna de la función (caja negra).
// ============================================================

const {
  toLocalDateString,
  obtenerSaludo,
  etiquetaRol,
  cap,
  esEmailValido,
  esPasswordValida,
  tieneAcceso,
  transicionPermitida,
  calcularStats,
  ESTADOS_VALIDOS,
} = require('../funciones');


// ════════════════════════════════════════════════════════════
//  MÓDULO 1 — FECHAS (toLocalDateString)
// ════════════════════════════════════════════════════════════
describe('📅 Módulo 1: Conversión de fechas (toLocalDateString)', () => {

  test('TC-F01 | Fecha válida → retorna formato YYYY-MM-DD', () => {
    const fecha = new Date(2025, 6, 15); // 15 de julio 2025
    expect(toLocalDateString(fecha)).toBe('2025-07-15');
  });

  test('TC-F02 | Mes de un dígito → se rellena con cero (padding)', () => {
    const fecha = new Date(2025, 0, 5); // 5 de enero 2025
    expect(toLocalDateString(fecha)).toBe('2025-01-05');
  });

  test('TC-F03 | Día de un dígito → se rellena con cero (padding)', () => {
    const fecha = new Date(2025, 11, 3); // 3 de diciembre 2025
    expect(toLocalDateString(fecha)).toBe('2025-12-03');
  });

  test('TC-F04 | Entrada null → retorna null (sin crash)', () => {
    expect(toLocalDateString(null)).toBeNull();
  });

  test('TC-F05 | Entrada undefined → retorna null (sin crash)', () => {
    expect(toLocalDateString(undefined)).toBeNull();
  });

  test('TC-F06 | Último día del año → formato correcto', () => {
    const fecha = new Date(2025, 11, 31); // 31 de diciembre 2025
    expect(toLocalDateString(fecha)).toBe('2025-12-31');
  });

  test('TC-F07 | Primer día del año → formato correcto', () => {
    const fecha = new Date(2026, 0, 1); // 1 de enero 2026
    expect(toLocalDateString(fecha)).toBe('2026-01-01');
  });
});


// ════════════════════════════════════════════════════════════
//  MÓDULO 2 — SALUDO SEGÚN HORA (obtenerSaludo)
// ════════════════════════════════════════════════════════════
describe('👋 Módulo 2: Saludo según hora del día (obtenerSaludo)', () => {

  test('TC-S01 | Hora 5 (madrugada/mañana) → "Buenos días"', () => {
    expect(obtenerSaludo(5)).toBe('Buenos días');
  });

  test('TC-S02 | Hora 11 (antes del mediodía) → "Buenos días"', () => {
    expect(obtenerSaludo(11)).toBe('Buenos días');
  });

  test('TC-S03 | Hora 12 (mediodía exacto) → "Buenas tardes"', () => {
    expect(obtenerSaludo(12)).toBe('Buenas tardes');
  });

  test('TC-S04 | Hora 18 (final de la tarde) → "Buenas tardes"', () => {
    expect(obtenerSaludo(18)).toBe('Buenas tardes');
  });

  test('TC-S05 | Hora 19 (inicio de noche) → "Buenas noches"', () => {
    expect(obtenerSaludo(19)).toBe('Buenas noches');
  });

  test('TC-S06 | Hora 0 (medianoche) → "Buenas noches"', () => {
    expect(obtenerSaludo(0)).toBe('Buenas noches');
  });

  test('TC-S07 | Hora 4 (madrugada antes de amanecer) → "Buenas noches"', () => {
    expect(obtenerSaludo(4)).toBe('Buenas noches');
  });
});


// ════════════════════════════════════════════════════════════
//  MÓDULO 3 — ETIQUETAS DE ROL (etiquetaRol)
// ════════════════════════════════════════════════════════════
describe('🏷️  Módulo 3: Etiqueta de rol de usuario (etiquetaRol)', () => {

  test('TC-R01 | Rol "admin" → "Administrador"', () => {
    expect(etiquetaRol('admin')).toBe('Administrador');
  });

  test('TC-R02 | Rol "recepcionista" → "Recepcionista"', () => {
    expect(etiquetaRol('recepcionista')).toBe('Recepcionista');
  });

  test('TC-R03 | Rol "limpieza" → "Personal de Limpieza"', () => {
    expect(etiquetaRol('limpieza')).toBe('Personal de Limpieza');
  });

  test('TC-R04 | Rol "cliente" → "Huésped"', () => {
    expect(etiquetaRol('cliente')).toBe('Huésped');
  });

  test('TC-R05 | Rol desconocido → retorna el mismo valor sin error', () => {
    expect(etiquetaRol('superusuario')).toBe('superusuario');
  });
});


// ════════════════════════════════════════════════════════════
//  MÓDULO 4 — CAPITALIZACIÓN (cap)
// ════════════════════════════════════════════════════════════
describe('🔤 Módulo 4: Capitalizar tipo de habitación (cap)', () => {

  test('TC-C01 | "sencilla" → "Sencilla"', () => {
    expect(cap('sencilla')).toBe('Sencilla');
  });

  test('TC-C02 | "doble" → "Doble"', () => {
    expect(cap('doble')).toBe('Doble');
  });

  test('TC-C03 | "suite" → "Suite"', () => {
    expect(cap('suite')).toBe('Suite');
  });

  test('TC-C04 | String vacío "" → retorna ""', () => {
    expect(cap('')).toBe('');
  });

  test('TC-C05 | null → retorna ""', () => {
    expect(cap(null)).toBe('');
  });

  test('TC-C06 | Ya en mayúscula "Doble" → sigue igual', () => {
    expect(cap('Doble')).toBe('Doble');
  });
});


// ════════════════════════════════════════════════════════════
//  MÓDULO 5 — VALIDACIÓN DE EMAIL (esEmailValido)
// ════════════════════════════════════════════════════════════
describe('✉️  Módulo 5: Validación de email (esEmailValido)', () => {

  test('TC-E01 | Email válido → true', () => {
    expect(esEmailValido('recepcion@casona.com')).toBe(true);
  });

  test('TC-E02 | Email con subdominio → true', () => {
    expect(esEmailValido('admin@hotel.co')).toBe(true);
  });

  test('TC-E03 | Sin @ → false', () => {
    expect(esEmailValido('recepcioncasona.com')).toBe(false);
  });

  test('TC-E04 | Sin dominio → false', () => {
    expect(esEmailValido('recepcion@')).toBe(false);
  });

  test('TC-E05 | String vacío → false', () => {
    expect(esEmailValido('')).toBe(false);
  });

  test('TC-E06 | null → false', () => {
    expect(esEmailValido(null)).toBe(false);
  });

  test('TC-E07 | Con espacios al inicio/fin → true (trim aplicado)', () => {
    expect(esEmailValido('  admin@casona.com  ')).toBe(true);
  });
});


// ════════════════════════════════════════════════════════════
//  MÓDULO 6 — VALIDACIÓN DE CONTRASEÑA (esPasswordValida)
// ════════════════════════════════════════════════════════════
describe('🔑 Módulo 6: Validación de contraseña (esPasswordValida)', () => {

  test('TC-P01 | Contraseña de 4 caracteres → true (mínimo aceptado)', () => {
    expect(esPasswordValida('1234')).toBe(true);
  });

  test('TC-P02 | Contraseña larga segura → true', () => {
    expect(esPasswordValida('hotel2025!')).toBe(true);
  });

  test('TC-P03 | Solo 3 caracteres → false (menos del mínimo)', () => {
    expect(esPasswordValida('abc')).toBe(false);
  });

  test('TC-P04 | String vacío → false', () => {
    expect(esPasswordValida('')).toBe(false);
  });

  test('TC-P05 | null → false', () => {
    expect(esPasswordValida(null)).toBe(false);
  });

  test('TC-P06 | Solo espacios → false', () => {
    expect(esPasswordValida('    ')).toBe(false);
  });
});


// ════════════════════════════════════════════════════════════
//  MÓDULO 7 — CONTROL DE ACCESO (tieneAcceso)
// ════════════════════════════════════════════════════════════
describe('🔐 Módulo 7: Control de acceso por rol (tieneAcceso)', () => {

  test('TC-A01 | Admin accede a módulo "limpieza" → true', () => {
    expect(tieneAcceso('admin', 'limpieza')).toBe(true);
  });

  test('TC-A02 | Admin accede a módulo "recepcionista" → true', () => {
    expect(tieneAcceso('admin', 'recepcionista')).toBe(true);
  });

  test('TC-A03 | Limpieza accede a "limpieza" → true', () => {
    expect(tieneAcceso('limpieza', 'limpieza')).toBe(true);
  });

  test('TC-A04 | Limpieza intenta acceder a "recepcionista" → false', () => {
    expect(tieneAcceso('limpieza', 'recepcionista')).toBe(false);
  });

  test('TC-A05 | Limpieza intenta acceder a "admin" → false', () => {
    expect(tieneAcceso('limpieza', 'admin')).toBe(false);
  });

  test('TC-A06 | Cliente intenta acceder a "recepcionista" → false', () => {
    expect(tieneAcceso('cliente', 'recepcionista')).toBe(false);
  });

  test('TC-A07 | Sin sesión (null) → false', () => {
    expect(tieneAcceso(null, 'limpieza')).toBe(false);
  });
});


// ════════════════════════════════════════════════════════════
//  MÓDULO 8 — TRANSICIONES DE ESTADO (transicionPermitida)
// ════════════════════════════════════════════════════════════
describe('🔄 Módulo 8: Transiciones de estado de habitación', () => {

  test('TC-T01 | ocupada → limpieza ✅ (check-out genera limpieza)', () => {
    expect(transicionPermitida('ocupada', 'limpieza')).toBe(true);
  });

  test('TC-T02 | limpieza → disponible ✅ (limpieza terminada)', () => {
    expect(transicionPermitida('limpieza', 'disponible')).toBe(true);
  });

  test('TC-T03 | limpieza → mantenimiento ✅ (problema reportado)', () => {
    expect(transicionPermitida('limpieza', 'mantenimiento')).toBe(true);
  });

  test('TC-T04 | disponible → ocupada ✅ (check-in)', () => {
    expect(transicionPermitida('disponible', 'ocupada')).toBe(true);
  });

  test('TC-T05 | disponible → limpieza ✅ (iniciar limpieza manual)', () => {
    expect(transicionPermitida('disponible', 'limpieza')).toBe(true);
  });

  test('TC-T06 | mantenimiento → disponible ✅ (reparación lista)', () => {
    expect(transicionPermitida('mantenimiento', 'disponible')).toBe(true);
  });

  test('TC-T07 | ocupada → disponible ❌ (no se puede saltar limpieza)', () => {
    expect(transicionPermitida('ocupada', 'disponible')).toBe(false);
  });

  test('TC-T08 | disponible → mantenimiento ❌ (no es una transición válida)', () => {
    expect(transicionPermitida('disponible', 'mantenimiento')).toBe(false);
  });

  test('TC-T09 | bloqueada → cualquier estado ❌ (bloqueada no cambia)', () => {
    expect(transicionPermitida('bloqueada', 'disponible')).toBe(false);
    expect(transicionPermitida('bloqueada', 'limpieza')).toBe(false);
  });

  test('TC-T10 | Estado inválido como origen → false (no explota)', () => {
    expect(transicionPermitida('fantasma', 'disponible')).toBe(false);
  });
});


// ════════════════════════════════════════════════════════════
//  MÓDULO 9 — ESTADÍSTICAS DE HABITACIONES (calcularStats)
// ════════════════════════════════════════════════════════════
describe('📊 Módulo 9: Cálculo de estadísticas de habitaciones', () => {

  const habitaciones = [
    { id: 1, numero: '101', estado: 'disponible' },
    { id: 2, numero: '102', estado: 'disponible' },
    { id: 3, numero: '103', estado: 'ocupada'    },
    { id: 4, numero: '104', estado: 'limpieza'   },
    { id: 5, numero: '105', estado: 'limpieza'   },
    { id: 6, numero: '106', estado: 'mantenimiento' },
  ];

  test('TC-ST01 | Cuenta correctamente habitaciones disponibles', () => {
    expect(calcularStats(habitaciones).disponible).toBe(2);
  });

  test('TC-ST02 | Cuenta correctamente habitaciones ocupadas', () => {
    expect(calcularStats(habitaciones).ocupada).toBe(1);
  });

  test('TC-ST03 | Cuenta correctamente habitaciones en limpieza', () => {
    expect(calcularStats(habitaciones).limpieza).toBe(2);
  });

  test('TC-ST04 | Cuenta correctamente habitaciones en mantenimiento', () => {
    expect(calcularStats(habitaciones).mantenimiento).toBe(1);
  });

  test('TC-ST05 | Lista vacía → todos los conteos en 0', () => {
    const stats = calcularStats([]);
    expect(stats.disponible).toBe(0);
    expect(stats.ocupada).toBe(0);
    expect(stats.limpieza).toBe(0);
    expect(stats.mantenimiento).toBe(0);
  });

  test('TC-ST06 | Total de habitaciones coincide con la suma de stats', () => {
    const stats = calcularStats(habitaciones);
    const total = stats.disponible + stats.ocupada + stats.limpieza + stats.mantenimiento + stats.bloqueada;
    expect(total).toBe(habitaciones.length);
  });
});
