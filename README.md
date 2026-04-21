# 🏨 Casona Santa Rosa — Sistema de Gestión Hotelera

Sistema de gestión hotelera completo para el **Hotel Boutique Casona Santa Rosa** ubicado en Chía, Cundinamarca, Colombia. Desarrollado con HTML, CSS, JavaScript, PHP y MySQL.

---

## 📋 Descripción

Sistema web integral que permite gestionar todas las operaciones del hotel: reservas, check-in/out, pagos, limpieza, habitaciones y huéspedes. Incluye portal para clientes y módulos diferenciados por rol de usuario.

---

## 🚀 Funcionalidades

### Por módulo:
| Módulo | Rol | Funcionalidades |
|---|---|---|
| **Admin** | Administrador | Dashboard, habitaciones, reservas, usuarios, calendario Gantt, códigos promo, historial |
| **Recepción** | Recepcionista | Reservas, check-in/out, pagos, calendario de disponibilidad |
| **Limpieza** | Personal | Estado de habitaciones, reportar problemas, marcar como listas |
| **Cliente** | Huésped | Ver habitaciones, crear reservas, historial, editar perfil |
| **Web** | Público | Vitrina del hotel, reservar habitaciones |

### Características técnicas:
- ✅ Autenticación con roles (admin, recepcionista, limpieza, cliente)
- ✅ Contraseñas hasheadas con bcrypt
- ✅ API REST en PHP con autenticación por API Key
- ✅ Calendario Gantt de reservas con colores por estado
- ✅ Subida de fotos de habitaciones
- ✅ Códigos de descuento / promociones
- ✅ Historial de acciones por reserva
- ✅ Estado No Show para huéspedes que no se presentan
- ✅ Cálculo automático de IVA 19%
- ✅ 92 pruebas automatizadas (Jest)

---

## 🛠️ Tecnologías

| Capa | Tecnología |
|---|---|
| Frontend | HTML5, CSS3, JavaScript (Vanilla) |
| Backend | PHP 8.2 |
| Base de datos | MySQL / MariaDB |
| Servidor local | XAMPP |
| Testing | Jest (Node.js) |
| Estilos | CSS propio + Google Fonts (Inter) |

---

## ⚙️ Instalación local

### Requisitos
- [XAMPP](https://www.apachefriends.org/) (Apache + MySQL + PHP)
- [Node.js](https://nodejs.org/) (para las pruebas)
- Navegador moderno

### Pasos

**1. Clonar el repositorio:**
```bash
git clone https://github.com/TU_USUARIO/casona-santa-rosa.git
```

**2. Copiar a XAMPP:**
```
C:\xampp\htdocs\casona\
```

**3. Configurar la clave de API:**

En `js/config.js`:
```javascript
window.API_KEY = 'tu_clave_secreta_aqui';
```

En `api.php`:
```php
$API_SECRET = 'tu_clave_secreta_aqui'; // misma clave
```

**4. Importar la base de datos:**
- Abrir `http://localhost:8080/phpmyadmin`
- Crear base de datos: `casona_santa_rosa`
- Importar: `database/casona_santa_rosa.sql`

**5. Iniciar XAMPP:**
- Start → Apache
- Start → MySQL

**6. Abrir el sistema:**
```
http://localhost:8080/casona/index.html
```

### Credenciales de prueba
| Usuario | Email | Contraseña | Rol |
|---|---|---|---|
| Admin | admin@hotelboutique.com | (definida al importar) | Administrador |
| Recepción | recepcion@hotelboutique.com | (definida al importar) | Recepcionista |
| Limpieza | limpieza@hotelboutique.com | (definida al importar) | Limpieza |

---

## 🧪 Pruebas automatizadas

```bash
# Instalar dependencias
npm install

# Correr todas las pruebas (92 en total)
npm test

# Solo pruebas unitarias (61)
npm run test:unit

# Solo pruebas de API (31) — requiere XAMPP corriendo
npm run test:api
```

### Tipos de prueba incluidos:
1. 🟢 Smoke Testing
2. 🟢 Black Box Testing
3. 🟢 Integration Testing
4. 🟢 Data Testing
5. 🟢 Security Testing
6. 🟢 Performance Testing
7. 🟢 Stress Testing
8. 🟢 Regression Testing
9. 🟢 Sanity Testing
10. 🟢 Acceptance Testing
11. 🔍 Exploratory Testing (manual)
12. 🟣 White Box Testing
13. 🟣 Unit Testing

### Pruebas en navegador:
1. Abrir `http://localhost:8080/casona/index.html`
2. F12 → Console
3. Pegar el contenido de `tests/casona_frontend_tests.js`

---

## 📁 Estructura del proyecto

```
casona-santa-rosa/
│
├── index.html          ← Login y registro
├── admin.html          ← Panel de administración
├── recepcion.html      ← Módulo de recepción
├── limpieza.html       ← Módulo de limpieza
├── cliente.html        ← Portal del huésped
├── web.html            ← Sitio público del hotel
│
├── api.php             ← API REST (backend PHP)
├── upload.php          ← Subida de fotos
├── funciones.js        ← Lógica pura (funciones testables)
│
├── js/
│   ├── config.js       ← Configuración de API
│   ├── auth.js         ← Autenticación y sesión
│   ├── db-adapter.js   ← Adaptador de llamadas a la API
│   ├── shared.js       ← Funciones compartidas de UI
│   └── email.js        ← Notificaciones por email
│
├── css/
│   └── estilos.css     ← Estilos globales
│
├── database/
│   └── casona_santa_rosa.sql  ← Esquema y datos de ejemplo
│
├── tests/
│   ├── casona.test.js           ← 61 pruebas unitarias
│   ├── casona_api.test.js       ← 31 pruebas de API
│   └── casona_frontend_tests.js ← Pruebas de frontend (consola)
│
├── uploads/
│   └── habitaciones/   ← Fotos de habitaciones (no incluidas en repo)
│
└── package.json
```

---

## 🔒 Seguridad

- Autenticación por API Key en todas las peticiones
- Contraseñas con hash bcrypt (nunca en texto plano)
- El `password_hash` nunca se expone en respuestas de la API
- Tablas de BD protegidas con whitelist (solo tablas permitidas)
- Prepared statements contra SQL injection

---

## 🌐 Despliegue en Hostinger

1. Subir todos los archivos a `public_html/`
2. Crear BD en cPanel → MySQL Databases
3. Importar `database/casona_santa_rosa.sql`
4. Actualizar credenciales en `api.php`:
```php
$DB_HOST = 'localhost';
$DB_NAME = 'u123456789_casona';
$DB_USER = 'u123456789_admin';
$DB_PASS = 'tu_password_hostinger';
$API_SECRET = 'tu_clave_secreta_larga';
```
5. Activar HTTPS desde el panel de Hostinger (gratis con Let's Encrypt)

---

## 👤 Autor

Desarrollado por **Eric Reyes** — [GitHub](https://github.com/TU_USUARIO)

Hotel Boutique Casona Santa Rosa · Chía, Cundinamarca, Colombia
