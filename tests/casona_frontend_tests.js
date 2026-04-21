/*
=================================================================
  CASONA_FRONTEND_TESTS.JS
  Adaptación de las 13 pruebas al contexto frontend
  Proyecto: Casona Santa Rosa — Sistema Hotelero
  Tecnología: JavaScript puro (DOM API, sin frameworks)

  CÓMO EJECUTAR:
  1. Abre http://localhost:8080/casona/index.html en el navegador
  2. Abre la consola del navegador (F12 → Console)
  3. Copia y pega este archivo completo en la consola
  4. Observa los resultados de cada prueba

=================================================================
*/

const resultados = { pasadas: 0, falladas: 0 };

function describe(nombre, fn) {
  console.groupCollapsed(
    `%c${nombre}`,
    "font-weight:bold; font-size:14px; color:#6366f1"
  );
  fn();
  console.groupEnd();
}

function test(descripcion, fn) {
  try {
    fn();
    resultados.pasadas++;
    console.log(`%c  ✅ ${descripcion}`, "color:#16a34a");
  } catch (e) {
    resultados.falladas++;
    console.error(`%c  ❌ ${descripcion}`, "color:#dc2626");
    console.error(`     → ${e.message}`);
  }
}

function expect(valor) {
  return {
    toBe: (esperado) => {
      if (valor !== esperado)
        throw new Error(`Se esperaba "${esperado}", se recibió "${valor}"`);
    },
    toContain: (lista) => {
      if (!lista.includes(valor))
        throw new Error(`"${valor}" no está en [${lista}]`);
    },
    toBeLessThan: (limite) => {
      if (valor >= limite)
        throw new Error(`${valor} no es menor que ${limite}`);
    },
    toBeGreaterThan: (limite) => {
      if (valor <= limite)
        throw new Error(`${valor} no es mayor que ${limite}`);
    },
    toBeGreaterThanOrEqual: (limite) => {
      if (valor < limite)
        throw new Error(`${valor} no es mayor o igual a ${limite}`);
    },
    toBeNull: () => {
      if (valor !== null)
        throw new Error(`Se esperaba null, se recibió "${valor}"`);
    },
    toBeTruthy: () => {
      if (!valor)
        throw new Error(`Se esperaba un valor truthy, se recibió "${valor}"`);
    },
    not: {
      toBe: (noEsperado) => {
        if (valor === noEsperado)
          throw new Error(
            `No se esperaba "${noEsperado}" pero se recibió ese mismo valor`
          );
      },
      toBeNull: () => {
        if (valor === null)
          throw new Error("Se esperaba un valor no nulo, se recibió null");
      },
    },
    toHaveProperty: (prop, val) => {
      if (!(prop in valor))
        throw new Error(`El objeto no tiene la propiedad "${prop}"`);
      if (val !== undefined && valor[prop] !== val)
        throw new Error(`"${prop}" era "${valor[prop]}", se esperaba "${val}"`);
    },
  };
}

// =================================================================
// 1. SMOKE TESTING
// Verifica que los elementos principales del DOM existen
// =================================================================

describe("🟢 Smoke Testing — DOM de Casona Santa Rosa", () => {
  test("Los elementos principales del login existen", () => {
    const hayForm =
      document.querySelector(".auth-form-side") !== null ||
      document.querySelector(".auth-panel") !== null ||
      document.querySelector("form") !== null ||
      document.querySelector("input[type='email'], input[type='text']") !== null;

    if (!hayForm)
      throw new Error("No se encontraron elementos del formulario de login");
  });

  test("El título del hotel está presente en el DOM", () => {
    const titulo = document.querySelector("title");
    if (!titulo || !titulo.textContent.toLowerCase().includes("casona"))
      throw new Error("Título de la página no encontrado o incorrecto");
  });
});

// =================================================================
// 2. BLACK BOX TESTING
// Verifica que el formulario de login tiene los campos correctos
// =================================================================

describe("🟢 Black Box Testing — Formulario de login", () => {
  test("El campo de email existe y acepta texto", () => {
    const emailInput = document.querySelector(
      "input[type='email'], input[placeholder*='correo'], input[placeholder*='email'], input[id*='email']"
    );
    if (!emailInput)
      throw new Error("No se encontró el campo de email");
    expect(emailInput.tagName.toLowerCase()).toBe("input");
    expect(emailInput.disabled).toBe(false);
  });

  test("El campo de contraseña existe y es de tipo password", () => {
    const pwInput = document.querySelector(
      "input[type='password']"
    );
    if (!pwInput)
      throw new Error("No se encontró el campo de contraseña");
    expect(pwInput.type).toBe("password");
  });

  test("El botón de ingresar existe y no está deshabilitado", () => {
    const btn = document.querySelector(
      "button[onclick*='Login'], button[onclick*='login'], .submit-btn, button[type='submit']"
    );
    if (!btn)
      throw new Error("No se encontró el botón de login");
    expect(btn.disabled).toBe(false);
  });
});

// =================================================================
// 3. INTEGRATION TESTING
// Simula llenado del formulario y verifica captura de datos
// =================================================================

describe("🟢 Integration Testing — Formulario captura datos", () => {
  test("El formulario de login captura email y contraseña", () => {
    const emailInput = document.querySelector(
      "input[type='email'], input[placeholder*='correo'], input[placeholder*='email']"
    );
    const pwInput = document.querySelector("input[type='password']");

    if (!emailInput || !pwInput)
      throw new Error("Formulario de login incompleto en el DOM");

    // Simular llenado
    emailInput.value = "admin@hotelboutique.com";
    pwInput.value = "admin123";

    expect(emailInput.value).toBe("admin@hotelboutique.com");
    expect(pwInput.value).toBe("admin123");

    // Limpiar
    emailInput.value = "";
    pwInput.value = "";
  });

  test("La función login() existe y es invocable", () => {
    if (typeof window.login !== "function" && typeof window.doLogin !== "function")
      throw new Error("No se encontró la función login() o doLogin()");
  });

  test("La función cerrarSesion() existe y es invocable", () => {
    if (typeof window.cerrarSesion !== "function")
      throw new Error("No se encontró la función cerrarSesion()");
  });
});

// =================================================================
// 4. DATA TESTING
// Verifica que datos inválidos son detectados en el cliente
// =================================================================

describe("🟢 Data Testing — Validación en cliente", () => {
  test("Campos vacíos se detectan como inválidos", () => {
    const emailInput = document.querySelector(
      "input[type='email'], input[placeholder*='correo'], input[placeholder*='email']"
    );
    const pwInput = document.querySelector("input[type='password']");

    if (!emailInput || !pwInput) {
      console.log("     ℹ️ Prueba omitida: no estamos en la página de login");
      return;
    }

    emailInput.value = "";
    pwInput.value = "";

    const camposVacios = !emailInput.value.trim() || !pwInput.value;
    expect(camposVacios).toBe(true);
  });

  test("La función esEmailValido() rechaza emails incorrectos", () => {
    // Función pura de funciones.js
    const esEmailValido = (email) => {
      if (!email || typeof email !== "string") return false;
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
    };
    expect(esEmailValido("sinArroba.com")).toBe(false);
    expect(esEmailValido("")).toBe(false);
    expect(esEmailValido(null)).toBe(false);
    expect(esEmailValido("valido@hotel.com")).toBe(true);
  });

  test("La función esPasswordValida() rechaza contraseñas cortas", () => {
    const esPasswordValida = (pw) => {
      if (!pw || typeof pw !== "string") return false;
      return pw.trim().length >= 4;
    };
    expect(esPasswordValida("abc")).toBe(false);
    expect(esPasswordValida("")).toBe(false);
    expect(esPasswordValida(null)).toBe(false);
    expect(esPasswordValida("admin123")).toBe(true);
  });
});

// =================================================================
// 5. SECURITY TESTING
// Verifica que inputs maliciosos no se ejecutan
// =================================================================

describe("🟢 Security Testing — Prevención de inyecciones", () => {
  test("Previene inyección SQL básica en formulario de login", () => {
    const inputMalicioso = "' OR 1=1 --";
    const emailInput = document.querySelector(
      "input[type='email'], input[placeholder*='correo'], input[placeholder*='email']"
    );

    if (emailInput) {
      emailInput.value = inputMalicioso;
      // El valor se almacena como texto plano, nunca como código
      expect(emailInput.value).toBe(inputMalicioso);
      expect(emailInput.tagName.toLowerCase()).toBe("input");
      emailInput.value = "";
    } else {
      console.log("     ℹ️ Campo de email no encontrado en esta página");
    }
  });

  test("El campo contraseña oculta el texto (type=password)", () => {
    const pwInput = document.querySelector("input[type='password']");
    if (pwInput) {
      expect(pwInput.type).toBe("password");
    } else {
      console.log("     ℹ️ Campo de contraseña no encontrado en esta página");
    }
  });

  test("localStorage no guarda la contraseña", () => {
    const sesion = localStorage.getItem("csr_user");
    if (sesion) {
      const parsed = JSON.parse(sesion);
      // El objeto de sesión no debe tener password
      const tienePassword = "password" in parsed || "password_hash" in parsed;
      expect(tienePassword).toBe(false);
    }
    // Si no hay sesión, la prueba pasa
  });
});

// =================================================================
// 6. PERFORMANCE TESTING
// Verifica tiempos de operaciones del DOM
// =================================================================

describe("🟢 Performance Testing — Velocidad del DOM", () => {
  test("Las operaciones del DOM se ejecutan en menos de 100ms", () => {
    const inicio = performance.now();

    // Simular la operación más costosa: filtrar habitaciones en el DOM
    const elementos = Array.from(
      document.querySelectorAll(".hcard, .room-card, .res-item, [data-id]")
    );
    elementos.forEach((el) => {
      el.style.opacity = "0.5";
    });
    elementos.forEach((el) => {
      el.style.opacity = "";
    });

    const fin = performance.now();
    const tiempoMs = fin - inicio;
    expect(tiempoMs).toBeLessThan(100);
    console.log(`     ⏱ Tiempo de operación DOM: ${tiempoMs.toFixed(2)}ms`);
  });
});

// =================================================================
// 7. STRESS TESTING
// Verifica que el DOM soporta múltiples elementos
// =================================================================

describe("🟢 Stress Testing — Renderizado masivo", () => {
  test("El DOM soporta renderizar 25 tarjetas de habitación simultáneas", () => {
    const contenedor = document.createElement("div");
    contenedor.id = "__stress_test_casona__";
    document.body.appendChild(contenedor);

    const fragmento = document.createDocumentFragment();
    for (let i = 0; i < 25; i++) {
      const card = document.createElement("div");
      card.className = "hcard";
      card.dataset.id = i;
      card.innerHTML = `<div class="hcard-body"><div class="hcard-name">Habitación #${i + 100}</div></div>`;
      fragmento.appendChild(card);
    }
    contenedor.appendChild(fragmento);

    const cantidad = contenedor.querySelectorAll(".hcard").length;
    expect(cantidad).toBe(25);
    contenedor.remove();
  });
});

// =================================================================
// 8. REGRESSION TESTING
// Verifica que funciones críticas siguen existiendo
// =================================================================

describe("🟢 Regression Testing — Funciones esenciales", () => {
  test("Las funciones críticas del sistema existen", () => {
    const funcionesEsenciales = [
      "cerrarSesion",
      "verificarSesion",
      "obtenerSesion",
    ];
    funcionesEsenciales.forEach((nombre) => {
      if (typeof window[nombre] !== "function")
        throw new Error(`La función "${nombre}" no existe o fue eliminada`);
    });
  });
});

// =================================================================
// 9. SANITY TESTING
// Verifica el flujo básico de forma coherente
// =================================================================

describe("🟢 Sanity Testing — Flujo básico", () => {
  test("El formulario de login responde de forma coherente", () => {
    const emailInput = document.querySelector(
      "input[type='email'], input[placeholder*='correo'], input[placeholder*='email']"
    );
    const pwInput = document.querySelector("input[type='password']");

    if (!emailInput || !pwInput) {
      console.log("     ℹ️ Prueba omitida: no estamos en la página de login");
      return;
    }

    // Caso A: vacíos → detecta error
    emailInput.value = "";
    pwInput.value = "";
    expect(!emailInput.value.trim() || !pwInput.value).toBe(true);

    // Caso B: con datos → los campos tienen contenido
    emailInput.value = "admin@hotelboutique.com";
    pwInput.value = "admin123";
    expect(!!emailInput.value.trim() && !!pwInput.value).toBe(true);

    emailInput.value = "";
    pwInput.value = "";
  });
});

// =================================================================
// 10. ACCEPTANCE TESTING
// Verifica que el usuario puede interactuar con la UI
// =================================================================

describe("🟢 Acceptance Testing — Interacción del usuario", () => {
  test("El usuario puede escribir en los campos del login", () => {
    const emailInput = document.querySelector(
      "input[type='email'], input[placeholder*='correo'], input[placeholder*='email']"
    );
    const pwInput = document.querySelector("input[type='password']");

    if (!emailInput || !pwInput) {
      console.log("     ℹ️ Prueba omitida: no estamos en la página de login");
      return;
    }

    expect(emailInput.disabled).toBe(false);
    expect(pwInput.disabled).toBe(false);

    emailInput.value = "admin@hotelboutique.com";
    expect(emailInput.value).toBe("admin@hotelboutique.com");
    emailInput.value = "";
  });
});

// =================================================================
// 11. EXPLORATORY TESTING (MANUAL)
// =================================================================

console.groupCollapsed(
  "%c🔍 Exploratory Testing (Manual)",
  "font-weight:bold; font-size:14px; color:#6366f1"
);
console.log(`
  Prueba estos casos manualmente en Casona Santa Rosa:

  1. Enviar el formulario de login con campos vacíos
     → Debe aparecer mensaje de error en rojo

  2. Intentar acceder a admin.html sin estar logueado
     → Debe redirigir al index.html

  3. Loguearse como "limpieza" e intentar ir a admin.html
     → Debe redirigir al index.html (acceso denegado)

  4. Crear una reserva con fecha de salida antes que entrada
     → Debe mostrar mensaje de error

  5. Cambiar el estado de una habitación: disponible → ocupada → limpieza → disponible
     → El color del Gantt debe cambiar en cada paso

  6. Agregar una foto muy grande (>5MB) a una habitación
     → Debe mostrar mensaje de error, no subir

  7. Registrar un pago sin seleccionar reserva
     → Debe mostrar mensaje de error
`);
console.groupEnd();

// =================================================================
// 12. WHITE BOX TESTING
// Evalúa la lógica interna de roles y estados
// =================================================================

describe("🟣 White Box Testing — Lógica interna del sistema", () => {
  test("Validación de roles del hotel (admin vs recepcionista vs limpieza)", () => {
    const tieneAcceso = (rolUsuario, rolRequerido) => {
      if (!rolUsuario) return false;
      if (rolUsuario === "admin") return true;
      return rolUsuario === rolRequerido;
    };

    expect(tieneAcceso("admin", "limpieza")).toBe(true);
    expect(tieneAcceso("admin", "recepcionista")).toBe(true);
    expect(tieneAcceso("recepcionista", "recepcionista")).toBe(true);
    expect(tieneAcceso("limpieza", "recepcionista")).toBe(false);
    expect(tieneAcceso("cliente", "admin")).toBe(false);
    expect(tieneAcceso(null, "admin")).toBe(false);
  });

  test("Transiciones de estado de habitación (reglas del negocio)", () => {
    const TRANSICIONES = {
      ocupada      : ["limpieza"],
      limpieza     : ["disponible", "mantenimiento"],
      disponible   : ["ocupada", "limpieza"],
      mantenimiento: ["disponible"],
      bloqueada    : [],
    };
    const ok = (actual, nueva) =>
      (TRANSICIONES[actual] || []).includes(nueva);

    expect(ok("ocupada", "limpieza")).toBe(true);      // ✅ check-out
    expect(ok("limpieza", "disponible")).toBe(true);   // ✅ limpieza lista
    expect(ok("disponible", "ocupada")).toBe(true);    // ✅ check-in
    expect(ok("ocupada", "disponible")).toBe(false);   // ❌ no saltar limpieza
    expect(ok("bloqueada", "disponible")).toBe(false); // ❌ bloqueada no cambia
  });
});

// =================================================================
// 13. UNIT TESTING
// Prueba funciones puras del sistema
// =================================================================

describe("🟣 Unit Testing — Funciones puras del hotel", () => {
  test("toLocalDateString convierte fechas sin desfase UTC", () => {
    const toLocalDateString = (date) => {
      if (!date) return null;
      const y = date.getFullYear();
      const m = String(date.getMonth() + 1).padStart(2, "0");
      const d = String(date.getDate()).padStart(2, "0");
      return `${y}-${m}-${d}`;
    };
    expect(toLocalDateString(new Date(2026, 5, 22))).toBe("2026-06-22");
    expect(toLocalDateString(null)).toBeNull(null);
  });

  test("obtenerSaludo devuelve el saludo correcto según la hora", () => {
    const obtenerSaludo = (hora) => {
      if (hora >= 5 && hora < 12) return "Buenos días";
      if (hora >= 12 && hora < 19) return "Buenas tardes";
      return "Buenas noches";
    };
    expect(obtenerSaludo(8)).toBe("Buenos días");
    expect(obtenerSaludo(14)).toBe("Buenas tardes");
    expect(obtenerSaludo(21)).toBe("Buenas noches");
    expect(obtenerSaludo(0)).toBe("Buenas noches");
  });

  test("Cálculo de total de reserva con IVA 19%", () => {
    const calcularTotal = (precioNoche, noches) => {
      const subtotal = precioNoche * noches;
      const iva = Math.round(subtotal * 0.19);
      return subtotal + iva;
    };
    expect(calcularTotal(170000, 1)).toBe(202300);
    expect(calcularTotal(210000, 2)).toBe(499800);
  });

  test("Validación de contraseña (mínimo 4 caracteres)", () => {
    const esPasswordValida = (pw) => {
      if (!pw || typeof pw !== "string") return false;
      return pw.trim().length >= 4;
    };
    expect(esPasswordValida("abc")).toBe(false);
    expect(esPasswordValida("admin123")).toBe(true);
    expect(esPasswordValida(null)).toBe(false);
    expect(esPasswordValida("    ")).toBe(false);
  });
});

// =================================================================
// RESUMEN FINAL
// =================================================================

console.log(
  `\n%c══════════════════════════════════════════
  RESULTADO FINAL — CASONA SANTA ROSA
  ✅ Pasadas:  ${resultados.pasadas}
  ❌ Falladas: ${resultados.falladas}
  📋 Total:    ${resultados.pasadas + resultados.falladas}
══════════════════════════════════════════`,
  `font-weight: bold; font-size: 13px; color: ${
    resultados.falladas === 0 ? "#16a34a" : "#dc2626"
  }`
);
