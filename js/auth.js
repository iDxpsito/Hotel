// ============================================================
//  js/auth.js — Casona Santa Rosa
// ============================================================

function guardarSesion(usuario) {
  localStorage.setItem('csr_user', JSON.stringify(usuario));
}

function obtenerSesion() {
  try { return JSON.parse(localStorage.getItem('csr_user')); }
  catch { return null; }
}

function cerrarSesion() {
  localStorage.removeItem('csr_user');
  window.location.href = 'index.html';
}

function verificarSesion(rolRequerido) {
  const u = obtenerSesion();
  if (!u) { window.location.href = 'index.html'; return null; }
  if (u.rol === 'admin') return u;
  if (rolRequerido && u.rol !== rolRequerido) {
    window.location.href = 'index.html'; return null;
  }
  return u;
}

async function login(email, password) {
  if (!email || !password) return { data: null, error: 'Completa todos los campos' };

  // Verificar contraseña vía endpoint seguro en PHP
  // (PHP hace el password_verify con el hash de la BD)
  const resp = await fetch(window.API_URL + '?action=login', {
    method : 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Api-Key'   : window.API_KEY || ''
    },
    body: JSON.stringify({ email: email.trim().toLowerCase(), password })
  });

  const j = await resp.json();
  if (j.error)  return { data: null, error: j.error };
  if (!j.data)  return { data: null, error: 'Correo no registrado' };

  const sesion = { id: j.data.id, nombre: j.data.nombre, email: j.data.email, rol: j.data.rol };
  guardarSesion(sesion);
  return { data: sesion, usuario: sesion, error: null };
}

function redirigirPorRol(rol) {
  const rutas = { admin:'admin.html', recepcionista:'recepcion.html', limpieza:'limpieza.html', cliente:'cliente.html' };
  window.location.href = rutas[rol] || 'index.html';
}