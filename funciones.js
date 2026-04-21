// ============================================================
//  funciones.js  —  Lógica pura del sistema Casona Santa Rosa
//  (funciones extraídas de shared.js, auth.js y limpieza.html
//   en formato CommonJS para poder ser importadas por Jest)
// ============================================================

// ── shared.js ───────────────────────────────────────────────

/**
 * Convierte un objeto Date al formato YYYY-MM-DD usando la
 * zona horaria LOCAL (evita desfases por UTC).
 */
function toLocalDateString(date) {
  if (!date) return null;
  const year  = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day   = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Devuelve el saludo según la hora del día.
 * @param {number} hora - 0 a 23
 */
function obtenerSaludo(hora) {
  if (hora >= 5  && hora < 12) return 'Buenos días';
  if (hora >= 12 && hora < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

/**
 * Devuelve la etiqueta legible del rol.
 */
function etiquetaRol(rol) {
  const labels = {
    admin         : 'Administrador',
    recepcionista : 'Recepcionista',
    limpieza      : 'Personal de Limpieza',
    cliente       : 'Huésped',
  };
  return labels[rol] || rol;
}

// ── limpieza.html (función inline) ──────────────────────────

/**
 * Capitaliza la primera letra de un string.
 */
function cap(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
}

// ── auth.js ─────────────────────────────────────────────────

/**
 * Valida si un email tiene formato básico correcto.
 * (Validación de front-end antes de consultar la BD)
 */
function esEmailValido(email) {
  if (!email || typeof email !== 'string') return false;
  const trimmed = email.trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed);
}

/**
 * Valida que la contraseña no esté vacía y tenga al menos 4 caracteres.
 */
function esPasswordValida(password) {
  if (!password || typeof password !== 'string') return false;
  return password.trim().length >= 4;
}

/**
 * Determina si un usuario tiene permiso para acceder a un módulo.
 * Admin siempre tiene acceso. Rol 'limpieza' solo accede a 'limpieza'.
 */
function tieneAcceso(rolUsuario, rolRequerido) {
  if (!rolUsuario) return false;
  if (rolUsuario === 'admin') return true;
  return rolUsuario === rolRequerido;
}

// ── Lógica de estados de habitaciones ───────────────────────

const ESTADOS_VALIDOS = ['disponible', 'ocupada', 'limpieza', 'mantenimiento', 'bloqueada'];

/**
 * Valida que una transición de estado de habitación sea permitida.
 * Reglas del negocio de la Casona Santa Rosa:
 *  - ocupada   → limpieza   ✅  (check-out)
 *  - limpieza  → disponible ✅  (limpieza terminada)
 *  - limpieza  → mantenimiento ✅ (problema reportado)
 *  - disponible→ ocupada    ✅  (check-in / reserva)
 *  - disponible→ limpieza   ✅  (iniciar limpieza manual)
 *  - mantenimiento → disponible ✅ (reparación lista)
 *  - cualquier otra          ❌
 */
const TRANSICIONES_PERMITIDAS = {
  ocupada      : ['limpieza'],
  limpieza     : ['disponible', 'mantenimiento'],
  disponible   : ['ocupada', 'limpieza'],
  mantenimiento: ['disponible'],
  bloqueada    : [],
};

function transicionPermitida(estadoActual, estadoNuevo) {
  const permitidos = TRANSICIONES_PERMITIDAS[estadoActual];
  if (!permitidos) return false;
  return permitidos.includes(estadoNuevo);
}

/**
 * Calcula las estadísticas de un arreglo de habitaciones.
 */
function calcularStats(habitaciones) {
  const stats = { disponible: 0, ocupada: 0, limpieza: 0, mantenimiento: 0, bloqueada: 0 };
  habitaciones.forEach(h => {
    if (stats[h.estado] !== undefined) stats[h.estado]++;
  });
  return stats;
}

// ── Exports (CommonJS para Jest) ─────────────────────────────
module.exports = {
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
  TRANSICIONES_PERMITIDAS,
};
