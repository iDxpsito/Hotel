// ============================================================
//  js/shared.js — Casona Santa Rosa
//  Funciones de UI reutilizadas en admin, recepción,
//  cliente y limpieza.
// ============================================================

// ── Fechas ──────────────────────────────────────────────────

/**
 * Convierte un Date al formato YYYY-MM-DD usando la zona
 * horaria LOCAL (evita desfases por UTC).
 */
function toLocalDateString(date) {
  if (!date) return null;
  const year  = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day   = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

// ── Saludo ──────────────────────────────────────────────────

/**
 * Devuelve el saludo según la hora del día.
 * @param {number} hora 0–23
 */
function obtenerSaludo(hora) {
  if (hora >= 5  && hora < 12) return 'Buenos días';
  if (hora >= 12 && hora < 19) return 'Buenas tardes';
  return 'Buenas noches';
}

/**
 * Pinta el saludo personalizado en los elementos #g-saludo y #g-fecha.
 * Se usa en admin.html, recepcion.html, limpieza.html y cliente.html.
 */
function mostrarSaludo(usuario) {
  const ahora  = new Date();
  const saludo = obtenerSaludo(ahora.getHours());
  const elSaludo = document.getElementById('g-saludo');
  const elFecha  = document.getElementById('g-fecha');

  if (elSaludo) {
    elSaludo.textContent = `${saludo}, ${usuario?.nombre?.split(' ')[0] || ''} 👋`;
  }

  if (elFecha) {
    const opciones = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
    elFecha.textContent = ahora.toLocaleDateString('es-CO', opciones);
  }
}

// ── Rol ─────────────────────────────────────────────────────

/**
 * Devuelve la etiqueta legible del rol.
 */
function etiquetaRol(rol) {
  const labels = {
    admin        : 'Administrador',
    recepcionista: 'Recepcionista',
    limpieza     : 'Personal de Limpieza',
    cliente      : 'Huésped',
  };
  return labels[rol] || rol;
}

// ── Capitalizar ─────────────────────────────────────────────

/**
 * Capitaliza la primera letra de un string.
 * Usada para el tipo de habitación (sencilla, doble, suite…).
 */
function cap(s) {
  return s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
}

// ── Formato de fecha DD/MM/YYYY ─────────────────────────────

/**
 * Convierte "2026-06-15" → "15/06/2026"
 */
function ff(f) {
  if (!f) return '-';
  const [y, m, d] = f.split('-');
  return `${d}/${m}/${y}`;
}

// ── Formato de moneda COP ───────────────────────────────────

/**
 * Formatea un número como moneda colombiana.
 * Ej: 1050000 → "$1.050.000 COP"
 */
function formatCOP(valor) {
  if (valor == null) return '-';
  return '$' + Number(valor).toLocaleString('es-CO') + ' COP';
}
