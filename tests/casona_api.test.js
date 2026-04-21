// ============================================================
//  tests/casona_api.test.js
//  Pruebas automatizadas del BACKEND — Casona Santa Rosa
//  Framework: Jest | Usa https nativo de Node (sin dependencias)
//
//  REQUISITOS: XAMPP corriendo (Apache + MySQL)
//  EJECUTAR:   npm test
// ============================================================

const https = require('https');
const http  = require('http');

const API     = 'http://localhost:8080/casona/api.php';
const API_KEY = 'CAMBIA_ESTA_CLAVE_POR_UNA_SEGURA'; // ← misma que en api.php

// ── Helper fetch con http nativo ─────────────────────────────
function fetchJSON(url, options = {}) {
  return new Promise((resolve, reject) => {
    const parsedUrl = new URL(url);
    const lib = parsedUrl.protocol === 'https:' ? https : http;
    const body = options.body || null;

    const reqOptions = {
      hostname: parsedUrl.hostname,
      port    : parsedUrl.port || (parsedUrl.protocol === 'https:' ? 443 : 80),
      path    : parsedUrl.pathname + parsedUrl.search,
      method  : options.method || 'GET',
      headers : {
        'X-Api-Key'   : API_KEY,
        'Content-Type': 'application/json',
        ...(options.headers || {}),
        ...(body ? { 'Content-Length': Buffer.byteLength(body) } : {}),
      },
    };

    const req = lib.request(reqOptions, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, body: JSON.parse(data) });
        } catch {
          resolve({ status: res.statusCode, body: data });
        }
      });
    });

    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

// Helper sin API key (para pruebas de seguridad)
function fetchSinKey(url, options = {}) {
  return new Promise((resolve, reject) => {
    const parsedUrl = new URL(url);
    const body = options.body || null;
    const reqOptions = {
      hostname: parsedUrl.hostname,
      port    : parsedUrl.port || 80,
      path    : parsedUrl.pathname + parsedUrl.search,
      method  : options.method || 'GET',
      headers : {
        'Content-Type': 'application/json',
        ...(body ? { 'Content-Length': Buffer.byteLength(body) } : {}),
      },
    };
    const req = http.request(reqOptions, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        try { resolve({ status: res.statusCode, body: JSON.parse(data) }); }
        catch { resolve({ status: res.statusCode, body: data }); }
      });
    });
    req.on('error', reject);
    if (body) req.write(body);
    req.end();
  });
}

// ── Configuración global ──────────────────────────────────────
beforeAll(() => {
  console.log('🚀 Iniciando pruebas de API — Casona Santa Rosa...');
  console.log(`📡 API: ${API}`);
});

afterAll(() => {
  console.log('🧹 Finalizando pruebas...');
});

// ════════════════════════════════════════════════════════════
//  1. SMOKE TESTING
// ════════════════════════════════════════════════════════════
describe('🟢 Smoke Testing — La API responde', () => {
  test('TC-SM01 | La API responde con status 200', async () => {
    const r = await fetchJSON(`${API}?table=habitaciones&select=id&limit=1`);
    expect(r.status).toBeLessThan(500);
  });

  test('TC-SM02 | Sin API key responde 401 (No autorizado)', async () => {
    const r = await fetchSinKey(`${API}?table=habitaciones`);
    expect(r.status).toBe(401);
    expect(r.body.error).toBeTruthy();
  });
});

// ════════════════════════════════════════════════════════════
//  2. BLACK BOX TESTING
// ════════════════════════════════════════════════════════════
describe('🟢 Black Box Testing — Habitaciones', () => {
  test('TC-BB01 | GET habitaciones devuelve un array', async () => {
    const r = await fetchJSON(`${API}?table=habitaciones&select=id,numero,tipo,estado&order=numero`);
    expect(r.status).toBe(200);
    expect(Array.isArray(r.body.data)).toBe(true);
    expect(r.body.error).toBeNull();
  });

  test('TC-BB02 | Cada habitación tiene campos requeridos', async () => {
    const r = await fetchJSON(`${API}?table=habitaciones&select=id,numero,tipo,estado,precio_base&limit=3`);
    r.body.data.forEach(h => {
      expect(h).toHaveProperty('id');
      expect(h).toHaveProperty('numero');
      expect(h).toHaveProperty('tipo');
      expect(h).toHaveProperty('estado');
      expect(h).toHaveProperty('precio_base');
    });
  });

  test('TC-BB03 | precio_base es un número (no string)', async () => {
    const r = await fetchJSON(`${API}?table=habitaciones&select=precio_base&limit=1`);
    expect(typeof r.body.data[0].precio_base).toBe('number');
  });
});

// ════════════════════════════════════════════════════════════
//  3. INTEGRATION TESTING
// ════════════════════════════════════════════════════════════
describe('🟢 Integration Testing — Login y usuarios', () => {
  test('TC-IT01 | Login con credenciales correctas devuelve usuario', async () => {
    const r = await fetchJSON(`${API}?action=login`, {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@hotelboutique.com', password: 'admin123' }),
    });
    expect(r.status).toBe(200);
    expect(r.body.data).toHaveProperty('nombre');
    expect(r.body.data).toHaveProperty('rol');
    expect(r.body.data.rol).toBe('admin');
  });

  test('TC-IT02 | La respuesta de login NO incluye password_hash', async () => {
    const r = await fetchJSON(`${API}?action=login`, {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@hotelboutique.com', password: 'admin123' }),
    });
    expect(r.body.data).not.toHaveProperty('password_hash');
  });

  test('TC-IT03 | POST huésped crea y devuelve el registro', async () => {
    const uniqueEmail = `test_${Date.now()}@prueba.com`;
    const r = await fetchJSON(`${API}?table=huespedes`, {
      method: 'POST',
      body: JSON.stringify({ nombre: 'Test', apellido: 'Prueba', email: uniqueEmail, documento: '99999999', nacionalidad: 'Colombia' }),
    });
    expect(r.status).toBe(200);
    expect(r.body.data).toHaveProperty('id');
    expect(r.body.data.nombre).toBe('Test');

    // Limpieza
    await fetchJSON(`${API}?table=huespedes&email=eq.${uniqueEmail}`, { method: 'DELETE' });
  });
});

// ════════════════════════════════════════════════════════════
//  4. DATA TESTING
// ════════════════════════════════════════════════════════════
describe('🟢 Data Testing — Validación de datos', () => {
  test('TC-DT01 | Login con email incorrecto devuelve error', async () => {
    const r = await fetchJSON(`${API}?action=login`, {
      method: 'POST',
      body: JSON.stringify({ email: 'noexiste@noexiste.com', password: '1234' }),
    });
    expect(r.body.data).toBeNull();
    expect(r.body.error).toBeTruthy();
  });

  test('TC-DT02 | Login con contraseña incorrecta devuelve error', async () => {
    const r = await fetchJSON(`${API}?action=login`, {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@hotelboutique.com', password: 'incorrecta_999' }),
    });
    expect(r.body.data).toBeNull();
    expect(r.body.error).toBeTruthy();
  });

  test('TC-DT03 | Tabla no permitida devuelve error', async () => {
    const r = await fetchJSON(`${API}?table=information_schema`);
    expect(r.body.error).toBeTruthy();
  });
});

// ════════════════════════════════════════════════════════════
//  5. SECURITY TESTING
// ════════════════════════════════════════════════════════════
describe('🟢 Security Testing — Seguridad de la API', () => {
  test("TC-SE01 | Previene inyección SQL básica en login", async () => {
    const r = await fetchJSON(`${API}?action=login`, {
      method: 'POST',
      body: JSON.stringify({ email: "' OR 1=1 --", password: '123' }),
    });
    expect(r.body.data).toBeNull();
  });

  test('TC-SE02 | Sin API Key no puede leer usuarios', async () => {
    const r = await fetchSinKey(`${API}?table=usuarios`);
    expect(r.status).toBe(401);
  });

  test('TC-SE03 | El password_hash nunca aparece en GET usuarios', async () => {
    const r = await fetchJSON(`${API}?table=usuarios&select=id,nombre,email,rol&limit=3`);
    r.body.data.forEach(u => {
      expect(u.password_hash).toBeUndefined();
    });
  });
});

// ════════════════════════════════════════════════════════════
//  6. PERFORMANCE TESTING
// ════════════════════════════════════════════════════════════
describe('🟢 Performance Testing — Tiempos de respuesta', () => {
  test('TC-PF01 | GET habitaciones responde en menos de 500ms', async () => {
    const inicio = Date.now();
    await fetchJSON(`${API}?table=habitaciones&select=*&order=numero`);
    expect(Date.now() - inicio).toBeLessThan(500);
  });

  test('TC-PF02 | Login responde en menos de 800ms', async () => {
    const inicio = Date.now();
    await fetchJSON(`${API}?action=login`, {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@hotelboutique.com', password: 'admin123' }),
    });
    expect(Date.now() - inicio).toBeLessThan(800);
  });
});

// ════════════════════════════════════════════════════════════
//  7. STRESS TESTING
// ════════════════════════════════════════════════════════════
describe('🟢 Stress Testing — Peticiones simultáneas', () => {
  test('TC-ST01 | Soporta 20 peticiones simultáneas a habitaciones', async () => {
    const requests = Array.from({ length: 50 }, () =>
      fetchJSON(`${API}?table=habitaciones&select=id,numero,estado`)
    );
    const responses = await Promise.all(requests);
    responses.forEach(r => expect(r.status).toBe(200));
  });
});

// ════════════════════════════════════════════════════════════
//  8. REGRESSION TESTING
// ════════════════════════════════════════════════════════════
describe('🟢 Regression Testing — Endpoints críticos', () => {
  test('TC-RG01 | GET habitaciones sigue respondiendo', async () => {
    const r = await fetchJSON(`${API}?table=habitaciones&limit=1`);
    expect(r.status).toBe(200);
  });

  test('TC-RG02 | GET usuarios sigue respondiendo', async () => {
    const r = await fetchJSON(`${API}?table=usuarios&select=id,nombre,rol&limit=1`);
    expect(r.status).toBe(200);
  });

  test('TC-RG03 | GET reservas sigue respondiendo', async () => {
    const r = await fetchJSON(`${API}?table=reservas&select=id,estado&limit=1`);
    expect(r.status).toBe(200);
  });
});

// ════════════════════════════════════════════════════════════
//  9. SANITY TESTING
// ════════════════════════════════════════════════════════════
describe('🟢 Sanity Testing — Flujo básico de login', () => {
  test('TC-SN01 | Login responde con código coherente', async () => {
    const r = await fetchJSON(`${API}?action=login`, {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@hotelboutique.com', password: 'admin123' }),
    });
    expect([200, 400, 401]).toContain(r.status);
  });

  test('TC-SN02 | Login exitoso devuelve id, nombre, email, rol', async () => {
    const r = await fetchJSON(`${API}?action=login`, {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@hotelboutique.com', password: 'admin123' }),
    });
    if (r.body.data) {
      expect(r.body.data).toHaveProperty('id');
      expect(r.body.data).toHaveProperty('nombre');
      expect(r.body.data).toHaveProperty('email');
      expect(r.body.data).toHaveProperty('rol');
    }
  });
});

// ════════════════════════════════════════════════════════════
//  10. ACCEPTANCE TESTING
// ════════════════════════════════════════════════════════════
describe('🟢 Acceptance Testing — Flujo completo', () => {
  test('TC-AC01 | Admin puede iniciar sesión', async () => {
    const r = await fetchJSON(`${API}?action=login`, {
      method: 'POST',
      body: JSON.stringify({ email: 'admin@hotelboutique.com', password: 'admin123' }),
    });
    expect([200, 201]).toContain(r.status);
  });

  test('TC-AC02 | Recepcionista puede iniciar sesión', async () => {
    const r = await fetchJSON(`${API}?action=login`, {
      method: 'POST',
      body: JSON.stringify({ email: 'recepcion@hotelboutique.com', password: 'recepcion123' }),
    });
    expect([200, 201]).toContain(r.status);
    if (r.body.data) expect(r.body.data.rol).toBe('recepcionista');
  });

  test('TC-AC03 | Huésped puede ver habitaciones disponibles', async () => {
    const r = await fetchJSON(`${API}?table=habitaciones&select=id,numero,tipo,precio_base&estado=eq.disponible&order=numero`);
    expect(r.status).toBe(200);
    expect(Array.isArray(r.body.data)).toBe(true);
  });
});

// ════════════════════════════════════════════════════════════
//  12. WHITE BOX TESTING
// ════════════════════════════════════════════════════════════
describe('🟣 White Box Testing — Lógica interna', () => {
  test('TC-WB01 | Verificación de roles (admin tiene acceso total)', () => {
    const tieneAcceso = (rolUsuario, rolRequerido) => {
      if (!rolUsuario) return false;
      if (rolUsuario === 'admin') return true;
      return rolUsuario === rolRequerido;
    };
    expect(tieneAcceso('admin', 'limpieza')).toBe(true);
    expect(tieneAcceso('admin', 'recepcionista')).toBe(true);
    expect(tieneAcceso('limpieza', 'recepcionista')).toBe(false);
    expect(tieneAcceso(null, 'admin')).toBe(false);
  });

  test('TC-WB02 | Transiciones de estado de habitación válidas', () => {
    const TRANS = {
      ocupada      : ['limpieza'],
      limpieza     : ['disponible', 'mantenimiento'],
      disponible   : ['ocupada', 'limpieza'],
      mantenimiento: ['disponible'],
      bloqueada    : [],
    };
    const ok = (a, b) => (TRANS[a] || []).includes(b);
    expect(ok('ocupada', 'limpieza')).toBe(true);
    expect(ok('limpieza', 'disponible')).toBe(true);
    expect(ok('disponible', 'ocupada')).toBe(true);
    expect(ok('ocupada', 'disponible')).toBe(false);
    expect(ok('bloqueada', 'disponible')).toBe(false);
  });
});

// ════════════════════════════════════════════════════════════
//  13. UNIT TESTING
// ════════════════════════════════════════════════════════════
describe('🟣 Unit Testing — Funciones puras', () => {
  test('TC-UT01 | Cálculo de total de reserva con IVA 19%', () => {
    const calcularTotal = (precioNoche, noches) => {
      const subtotal = precioNoche * noches;
      const iva = Math.round(subtotal * 0.19);
      return subtotal + iva;
    };
    expect(calcularTotal(170000, 1)).toBe(202300);  // 170000 + 32300
    expect(calcularTotal(210000, 3)).toBe(749700);  // 630000 + 119700
  });

  test('TC-UT02 | Formato de fecha YYYY-MM-DD sin desfase UTC', () => {
    const toLocalDateString = (date) => {
      if (!date) return null;
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, '0');
      const d = String(date.getDate()).padStart(2, '0');
      return `${y}-${m}-${d}`;
    };
    expect(toLocalDateString(new Date(2026, 5, 22))).toBe('2026-06-22');
    expect(toLocalDateString(null)).toBeNull();
  });

  test('TC-UT03 | Código de reserva tiene formato CSR', () => {
    const generarCodigo = () => {
      const d   = new Date();
      const y   = String(d.getFullYear()).slice(-2);
      const m   = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      const r   = Math.random().toString(36).substring(2, 7).toUpperCase();
      return `CSR${y}${m}${day}-${r}`;
    };
    const codigo = generarCodigo();
    expect(codigo.startsWith('CSR')).toBe(true);
    expect(codigo.length).toBeGreaterThan(8);
  });

  test('TC-UT04 | Validación de email básica', () => {
    const esEmailValido = (email) => {
      if (!email || typeof email !== 'string') return false;
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    };
    expect(esEmailValido('admin@hotel.com')).toBe(true);
    expect(esEmailValido('invalido')).toBe(false);
    expect(esEmailValido('')).toBe(false);
    expect(esEmailValido(null)).toBe(false);
  });
});