// ============================================================
//  js/config.js — Casona Santa Rosa
//  Configura la URL de la API según el entorno.
//
//  LOCAL (XAMPP): http://localhost:8080/casona/api.php
//  PRODUCCIÓN:    /api.php (mismo servidor)
//
//  ⚠️  Cambia API_KEY para que coincida con $API_SECRET en api.php
// ============================================================

const _esLocal = ['localhost', '127.0.0.1', ''].includes(window.location.hostname);
window.API_URL = _esLocal
  ? 'http://localhost:8080/casona/api.php'
  : '/api.php';

// Clave de autenticación — debe coincidir con $API_SECRET en api.php
window.API_KEY = 'CAMBIA_ESTA_CLAVE_POR_UNA_SEGURA';
