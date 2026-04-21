<?php
// ============================================================
//  api.php — Casona Santa Rosa
//  API REST PHP + MySQL — VERSIÓN SEGURA
// ============================================================

ini_set('post_max_size', '50M');
ini_set('upload_max_filesize', '50M');
ini_set('memory_limit', '256M');

// ── CONFIGURACIÓN ────────────────────────────────────────────
$DB_HOST    = 'localhost';
$DB_NAME    = 'casona_santa_rosa'; // ← cambia en Hostinger
$DB_USER    = 'root';               // ← cambia en Hostinger
$DB_PASS    = '';                    // ← cambia en Hostinger
// HOSTINGER: cambia estos valores con los de tu cPanel

// Clave secreta de API — cámbiala por una cadena aleatoria larga
// Puedes generar una en: https://randomkeygen.com/
$API_SECRET = 'CAMBIA_ESTA_CLAVE_POR_UNA_SEGURA'; // ← pon una clave larga y aleatoria

// Dominio permitido — cambia por tu dominio real en producción
// LOCAL: dejar '*' para desarrollo
$ALLOWED_ORIGIN = '*'; // producción: 'https://tudominio.com'

// ── CORS ─────────────────────────────────────────────────────
header("Access-Control-Allow-Origin: $ALLOWED_ORIGIN");
header('Access-Control-Allow-Methods: GET, POST, PATCH, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, X-Api-Key');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

// ── AUTENTICACIÓN POR API KEY ────────────────────────────────
// El frontend envía X-Api-Key en cada request
$apiKey = $_SERVER['HTTP_X_API_KEY'] ?? '';
if ($apiKey !== $API_SECRET) {
  http_response_code(401);
  echo json_encode(['data' => null, 'error' => 'No autorizado']);
  exit;
}

// ── CONEXIÓN ─────────────────────────────────────────────────
try {
  $pdo = new PDO(
    "mysql:host=$DB_HOST;dbname=$DB_NAME;charset=utf8mb4",
    $DB_USER, $DB_PASS,
    [PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
     PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
     PDO::ATTR_EMULATE_PREPARES   => false,
     PDO::ATTR_STRINGIFY_FETCHES  => false]
  );
} catch (PDOException $e) {
  echo json_encode(['data' => null, 'error' => 'Error de conexión']); exit;
}

// ── ROUTER ───────────────────────────────────────────────────
$method = $_SERVER['REQUEST_METHOD'];
$table  = isset($_GET['table']) ? preg_replace('/[^a-z_]/', '', $_GET['table']) : '';
$body   = json_decode(file_get_contents('php://input'), true) ?? [];


// ── LOGIN SEGURO ─────────────────────────────────────────────
if (isset($_GET['action']) && $_GET['action'] === 'login') {
  if ($method !== 'POST') { echo json_encode(['data'=>null,'error'=>'Método incorrecto']); exit; }
  $email    = trim(strtolower($body['email'] ?? ''));
  $password = $body['password'] ?? '';
  if (!$email || !$password) { echo json_encode(['data'=>null,'error'=>'Completa todos los campos']); exit; }

  $stmt = $pdo->prepare("SELECT id,nombre,email,rol,activo,password_hash FROM usuarios WHERE email = ?");
  $stmt->execute([$email]);
  $u = $stmt->fetch();

  if (!$u)       { echo json_encode(['data'=>null,'error'=>'Correo no registrado']); exit; }
  if (!$u['activo']) { echo json_encode(['data'=>null,'error'=>'Cuenta inactiva']); exit; }

  // Soportar tanto texto plano (legacy) como bcrypt
  $ok = password_verify($password, $u['password_hash'])
     || $password === $u['password_hash']; // fallback temporal para cuentas antiguas

  if (!$ok) { echo json_encode(['data'=>null,'error'=>'Contraseña incorrecta']); exit; }

  // Si era texto plano, aprovechar y hashear ahora
  if ($password === $u['password_hash']) {
    $hash = password_hash($password, PASSWORD_BCRYPT);
    $pdo->prepare("UPDATE usuarios SET password_hash = ? WHERE id = ?")->execute([$hash, $u['id']]);
  }

  echo json_encode(['data' => [
    'id'     => $u['id'],
    'nombre' => $u['nombre'],
    'email'  => $u['email'],
    'rol'    => $u['rol']
  ], 'error' => null]);
  exit;
}

if (!$table) { echo json_encode(['data' => null, 'error' => 'Tabla no especificada']); exit; }

$permitidas = ['usuarios','habitaciones','huespedes','reservas','pagos',
               'historial_reservas','codigos_promo','tareas_limpieza'];
if (!in_array($table, $permitidas)) {
  echo json_encode(['data' => null, 'error' => 'Tabla no permitida']); exit;
}

try {
  switch ($method) {

    case 'GET':
      $raw    = isset($_GET['select']) ? $_GET['select'] : '*';
      $fields = ($raw === '' || $raw === '*') ? '*' : $raw;
      $fields = preg_replace('/\w+\([^)]+\),?/', '', $fields);
      $fields = trim($fields, ',');
      if (!$fields) $fields = '*';

      $expand = isset($_GET['expand']) ? explode(',', $_GET['expand']) : [];
      $params = [];
      $where  = construir_where($_GET, $params);

      $sql = "SELECT $fields FROM `$table`";
      if ($where) $sql .= " WHERE $where";

      if (isset($_GET['order'])) {
        $orders = explode(',', $_GET['order']);
        $order_parts = [];
        foreach ($orders as $ord) {
          $ord = trim($ord);
          if (str_starts_with($ord, '-')) {
            $col = preg_replace('/[^a-z_]/', '', substr($ord, 1));
            $order_parts[] = "`$col` DESC";
          } else {
            $col = preg_replace('/[^a-z_]/', '', $ord);
            $order_parts[] = "`$col` ASC";
          }
        }
        $sql .= " ORDER BY " . implode(', ', $order_parts);
      }

      if (isset($_GET['limit'])) $sql .= " LIMIT " . intval($_GET['limit']);

      $stmt = $pdo->prepare($sql);
      $stmt->execute($params);
      $rows = $stmt->fetchAll();

      foreach ($expand as $fk) {
        $fk = trim($fk);
        $rel = preg_replace('/_id$/', '', $fk);
        $rel_table = null;
        foreach ($permitidas as $t) {
          if (str_starts_with($t, $rel)) { $rel_table = $t; break; }
        }
        if (!$rel_table) continue;
        foreach ($rows as &$row) {
          if (!empty($row[$fk])) {
            $s2 = $pdo->prepare("SELECT * FROM `$rel_table` WHERE id = ?");
            $s2->execute([$row[$fk]]);
            $row[$rel_table] = $s2->fetch() ?: null;
          }
        }
        unset($row);
      }

      foreach ($rows as &$row) parsear_json($row);
      unset($row);

      if (isset($_GET['single'])) {
        echo json_encode(['data' => $rows[0] ?? null, 'error' => null]);
      } else {
        echo json_encode(['data' => $rows, 'error' => null]);
      }
      break;

    case 'POST':
      $items   = isset($body[0]) ? $body : [$body];
      $creados = [];
      foreach ($items as $item) {
        // Hash de contraseñas al crear usuarios
        if ($table === 'usuarios' && isset($item['password_hash'])) {
          $item['password_hash'] = password_hash($item['password_hash'], PASSWORD_BCRYPT);
        }
        $item = sanitizar($item);
        if (empty($item)) { echo json_encode(['data'=>null,'error'=>'Datos vacíos']); exit; }
        $cols = implode(',', array_map(fn($k) => "`$k`", array_keys($item)));
        $vals = implode(',', array_fill(0, count($item), '?'));
        $stmt = $pdo->prepare("INSERT INTO `$table` ($cols) VALUES ($vals)");
        $stmt->execute(array_values($item));
        $id = $pdo->lastInsertId();
        $s2 = $pdo->prepare("SELECT * FROM `$table` WHERE id = ?");
        $s2->execute([$id]);
        $nuevo = $s2->fetch();
        parsear_json($nuevo);
        // Nunca devolver password_hash
        if ($table === 'usuarios') unset($nuevo['password_hash']);
        $creados[] = $nuevo;
      }
      echo json_encode(['data' => count($creados)===1 ? $creados[0] : $creados, 'error' => null]);
      break;

    case 'PATCH':
      $datos  = sanitizar($body);
      // Hash si se está cambiando la contraseña
      if ($table === 'usuarios' && isset($datos['password_hash'])) {
        $datos['password_hash'] = password_hash($datos['password_hash'], PASSWORD_BCRYPT);
      }
      if (empty($datos)) { echo json_encode(['data'=>null,'error'=>'Datos vacíos']); exit; }
      $sets   = implode(',', array_map(fn($k) => "`$k` = ?", array_keys($datos)));
      $params = array_values($datos);
      $where  = construir_where($_GET, $params);
      if (!$where) { echo json_encode(['data'=>null,'error'=>'Se requiere filtro']); exit; }
      $stmt = $pdo->prepare("UPDATE `$table` SET $sets WHERE $where");
      $stmt->execute($params);
      echo json_encode(['data' => null, 'error' => null]);
      break;

    case 'DELETE':
      $params = [];
      $where  = construir_where($_GET, $params);
      if (!$where) { echo json_encode(['data'=>null,'error'=>'Se requiere filtro']); exit; }
      $stmt = $pdo->prepare("DELETE FROM `$table` WHERE $where");
      $stmt->execute($params);
      echo json_encode(['data' => null, 'error' => null]);
      break;

    default:
      echo json_encode(['data' => null, 'error' => 'Método no soportado']);
  }

} catch (PDOException $e) {
  $msg = $e->getMessage();
  if (str_contains($msg, 'Duplicate') || str_contains($msg, 'unique')) {
    $msg = 'unique_violation: ' . $msg;
  }
  // En producción no exponer detalles del error
  echo json_encode(['data' => null, 'error' => $msg]);
}

// ── HELPERS ──────────────────────────────────────────────────

function construir_where(array $get, array &$params): string {
  $ops  = ['eq'=>'=','neq'=>'!=','gte'=>'>=','lte'=>'<=','gt'=>'>','lt'=>'<'];
  $conds = [];
  $skip  = ['table','select','order','limit','single','expand'];

  foreach ($get as $key => $val) {
    if (in_array($key, $skip)) continue;
    $col = preg_replace('/[^a-z_]/', '', $key);
    if (!$col) continue;

    foreach ($ops as $op => $sql_op) {
      if (str_starts_with($val, "$op.")) {
        $conds[]  = "`$col` $sql_op ?";
        $params[] = substr($val, strlen($op)+1);
        continue 2;
      }
    }

    if (str_starts_with($val, 'in.(')) {
      $vals = explode(',', trim(substr($val, 4), ')'));
      $ph   = implode(',', array_fill(0, count($vals), '?'));
      $conds[] = "`$col` IN ($ph)";
      foreach ($vals as $v) $params[] = $v;
    }

    if (str_starts_with($val, 'not_in.(')) {
      $vals = explode(',', trim(substr($val, 8), ')'));
      $ph   = implode(',', array_fill(0, count($vals), '?'));
      $conds[] = "`$col` NOT IN ($ph)";
      foreach ($vals as $v) $params[] = $v;
    }

    if (str_starts_with($val, 'not_')) {
      foreach ($ops as $op => $sql_op) {
        $pfx = 'not_' . $op . '.';
        if (str_starts_with($val, $pfx)) {
          $conds[]  = "NOT (`$col` $sql_op ?)";
          $params[] = substr($val, strlen($pfx));
          break;
        }
      }
    }
  }

  return implode(' AND ', $conds);
}

function sanitizar(array $data): array {
  $out = [];
  foreach ($data as $k => $v) {
    $k = preg_replace('/[^a-z_]/', '', $k);
    if (!$k) continue;
    $out[$k] = is_array($v) || is_object($v) ? json_encode($v, JSON_UNESCAPED_UNICODE) : $v;
  }
  return $out;
}

function parsear_json(array &$row): void {
  $floats = ['precio_base','total','subtotal','iva','descuento','monto','valor',
             'precio_noche','saldo_pendiente'];
  $ints   = ['id','capacidad','piso','numero_personas','usos_max','usos_actuales',
             'personas','es_corporativo','activo'];
  foreach ($row as $k => &$v) {
    if ($v === null) continue;
    // Nunca devolver password_hash
    if ($k === 'password_hash') { $v = null; continue; }
    if (in_array($k, $floats))  { $v = (float)$v; continue; }
    if (in_array($k, $ints))    { $v = (int)$v;   continue; }
    if (is_string($v) && strlen($v) > 0 && ($v[0] === '[' || $v[0] === '{')) {
      $decoded = json_decode($v, true);
      if ($decoded !== null) $v = $decoded;
    }
  }
}