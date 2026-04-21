<?php
// ============================================================
//  upload.php — Casona Santa Rosa
//  Sube fotos de habitaciones al servidor como archivos reales.
//  Devuelve la URL pública de la foto.
// ============================================================

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

// Carpeta donde se guardan las fotos
$uploadDir = __DIR__ . '/uploads/habitaciones/';
$publicDir = 'uploads/habitaciones/';

// Crear carpeta si no existe
if (!is_dir($uploadDir)) {
  mkdir($uploadDir, 0755, true);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
  echo json_encode(['url' => null, 'error' => 'Método no permitido']); exit;
}

if (empty($_FILES['foto'])) {
  echo json_encode(['url' => null, 'error' => 'No se recibió ningún archivo']); exit;
}

$file    = $_FILES['foto'];
$maxSize = 5 * 1024 * 1024; // 5MB

if ($file['error'] !== UPLOAD_ERR_OK) {
  echo json_encode(['url' => null, 'error' => 'Error al subir el archivo']); exit;
}

if ($file['size'] > $maxSize) {
  echo json_encode(['url' => null, 'error' => 'La foto supera el límite de 5MB']); exit;
}

// Validar que sea imagen
$allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
$finfo   = finfo_open(FILEINFO_MIME_TYPE);
$mime    = finfo_file($finfo, $file['tmp_name']);
finfo_close($finfo);

if (!in_array($mime, $allowed)) {
  echo json_encode(['url' => null, 'error' => 'Solo se permiten imágenes JPG, PNG, WEBP o GIF']); exit;
}

// Generar nombre único
$ext      = pathinfo($file['name'], PATHINFO_EXTENSION) ?: 'jpg';
$filename = uniqid('hab_', true) . '.' . strtolower($ext);
$destino  = $uploadDir . $filename;

if (!move_uploaded_file($file['tmp_name'], $destino)) {
  echo json_encode(['url' => null, 'error' => 'No se pudo guardar el archivo']); exit;
}

// Devolver URL pública
$protocol = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off') ? 'https' : 'http';
$host     = $_SERVER['HTTP_HOST'];
$base     = dirname($_SERVER['SCRIPT_NAME']);
$base     = rtrim($base, '/');
$url      = "$protocol://$host$base/$publicDir$filename";

echo json_encode(['url' => $url, 'error' => null]);
