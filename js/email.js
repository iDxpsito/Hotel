// ============================================================
//  js/email.js — Casona Santa Rosa
//  Envío de emails de notificación via EmailJS.
//
//  Para activarlo:
//  1. Crea una cuenta en emailjs.com (plan gratuito: 200/mes)
//  2. Crea un "Email Service" y un "Email Template"
//  3. Reemplaza los tres valores marcados con ← abajo
//  4. Descomenta la línea emailjs.init(...)
//
//  Mientras desarrollas localmente los emails simplemente
//  se imprimen en la consola del navegador (modo debug).
// ============================================================

const EMAIL_CFG = {
  serviceId  : 'service_XXXXXXX',   // ← tu Service ID de EmailJS
  templateId  : 'template_XXXXXXX', // ← tu Template ID de EmailJS
  publicKey   : 'XXXXXXXXXXXX',     // ← tu Public Key de EmailJS
  hotelEmail  : 'admin@hotelboutique.com',
  hotelNombre : 'Casona Santa Rosa',
};

// Descomentar cuando tengas EmailJS configurado:
// emailjs.init(EMAIL_CFG.publicKey);

const EMAIL_DEBUG = true; // ← cambiar a false en producción

// ── Helpers internos ────────────────────────────────────────

function _enviar(templateParams) {
  if (EMAIL_DEBUG) {
    console.log('[EMAIL] Simulado (modo local):', templateParams);
    return Promise.resolve();
  }
  return emailjs.send(EMAIL_CFG.serviceId, EMAIL_CFG.templateId, templateParams)
    .catch(e => console.error('[EMAIL] Error:', e));
}

// ── Funciones públicas ──────────────────────────────────────

/**
 * Confirmación de reserva al cliente.
 * @param {object} d - { email_cliente, nombre_cliente, habitacion, entrada, salida, total }
 */
function enviarConfirmacionCliente(d) {
  return _enviar({
    to_email   : d.email_cliente,
    to_name    : d.nombre_cliente,
    subject    : `✅ Reserva confirmada — ${EMAIL_CFG.hotelNombre}`,
    habitacion : d.habitacion,
    entrada    : d.entrada,
    salida     : d.salida,
    total      : d.total,
    hotel_nombre: EMAIL_CFG.hotelNombre,
  });
}

/**
 * Notificación interna al hotel (admin/recepción).
 * @param {object} d - { tipo, descripcion, reserva_id, usuario }
 */
function enviarNotificacionHotel(d) {
  return _enviar({
    to_email   : EMAIL_CFG.hotelEmail,
    to_name    : EMAIL_CFG.hotelNombre,
    subject    : `[${d.tipo || 'Notificación'}] ${d.descripcion || ''}`,
    reserva_id : d.reserva_id,
    usuario    : d.usuario,
    descripcion: d.descripcion,
    hotel_nombre: EMAIL_CFG.hotelNombre,
  });
}

/**
 * Notificación de cancelación al cliente.
 * @param {object} d - { email_cliente, nombre_cliente, reserva_id }
 */
function enviarCancelacionCliente(d) {
  return _enviar({
    to_email   : d.email_cliente,
    to_name    : d.nombre_cliente,
    subject    : `❌ Reserva cancelada — ${EMAIL_CFG.hotelNombre}`,
    reserva_id : d.reserva_id,
    hotel_nombre: EMAIL_CFG.hotelNombre,
  });
}
