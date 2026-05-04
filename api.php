<?php
// ── DB Connection ─────────────────────────────────────────────
$host = "localhost";
$db   = "fittrack";
$user = "root";
$pass = "";

try {
    $pdo = new PDO("mysql:host=$host;dbname=$db;charset=utf8mb4", $user, $pass, [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    ]);
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "DB connection failed: " . $e->getMessage()]);
    exit;
}

header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE");
header("Access-Control-Allow-Headers: Content-Type");

// Handle preflight
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { exit; }

$method   = $_SERVER['REQUEST_METHOD'];
$resource = $_GET['resource'] ?? '';
$id       = isset($_GET['id']) ? (int)$_GET['id'] : null;
$body     = json_decode(file_get_contents("php://input"), true) ?? [];

// ── ROUTER ────────────────────────────────────────────────────
if ($resource === 'meals') {

    if ($method === 'GET') {
        // READ — all meals, optionally filtered by date
        $date = $_GET['date'] ?? null;
        if ($date) {
            $stmt = $pdo->prepare("SELECT * FROM meals WHERE meal_date = ? ORDER BY created_at DESC");
            $stmt->execute([$date]);
        } else {
            $stmt = $pdo->query("SELECT * FROM meals ORDER BY meal_date DESC, created_at DESC");
        }
        echo json_encode($stmt->fetchAll());

    } elseif ($method === 'POST') {
        // CREATE
        $stmt = $pdo->prepare(
            "INSERT INTO meals (food_name, calories, protein, carbs, fats, meal_date)
             VALUES (?, ?, ?, ?, ?, ?)"
        );
        $stmt->execute([
            $body['food_name'] ?? 'Unknown',
            (int)($body['calories'] ?? 0),
            (float)($body['protein'] ?? 0),
            (float)($body['carbs']   ?? 0),
            (float)($body['fats']    ?? 0),
            $body['meal_date'] ?? date('Y-m-d'),
        ]);
        echo json_encode(["id" => $pdo->lastInsertId(), "message" => "Meal added"]);

    } elseif ($method === 'PUT' && $id) {
        // UPDATE
        $stmt = $pdo->prepare(
            "UPDATE meals SET food_name=?, calories=?, protein=?, carbs=?, fats=?, meal_date=? WHERE id=?"
        );
        $stmt->execute([
            $body['food_name'],
            (int)$body['calories'],
            (float)$body['protein'],
            (float)$body['carbs'],
            (float)$body['fats'],
            $body['meal_date'],
            $id,
        ]);
        echo json_encode(["message" => "Meal updated"]);

    } elseif ($method === 'DELETE' && $id) {
        // DELETE
        $stmt = $pdo->prepare("DELETE FROM meals WHERE id = ?");
        $stmt->execute([$id]);
        echo json_encode(["message" => "Meal deleted"]);
    }

} elseif ($resource === 'progress') {

    if ($method === 'GET') {
        $stmt = $pdo->query("SELECT * FROM progress ORDER BY log_date DESC");
        echo json_encode($stmt->fetchAll());

    } elseif ($method === 'POST') {
        $stmt = $pdo->prepare(
            "INSERT INTO progress (weight, body_fat, log_date, notes) VALUES (?, ?, ?, ?)"
        );
        $stmt->execute([
            (float)($body['weight']   ?? 0),
            $body['body_fat'] ? (float)$body['body_fat'] : null,
            $body['log_date'] ?? date('Y-m-d'),
            $body['notes']    ?? null,
        ]);
        echo json_encode(["id" => $pdo->lastInsertId(), "message" => "Progress logged"]);

    } elseif ($method === 'PUT' && $id) {
        $stmt = $pdo->prepare(
            "UPDATE progress SET weight=?, body_fat=?, log_date=?, notes=? WHERE id=?"
        );
        $stmt->execute([
            (float)$body['weight'],
            $body['body_fat'] ? (float)$body['body_fat'] : null,
            $body['log_date'],
            $body['notes'] ?? null,
            $id,
        ]);
        echo json_encode(["message" => "Progress updated"]);

    } elseif ($method === 'DELETE' && $id) {
        $stmt = $pdo->prepare("DELETE FROM progress WHERE id = ?");
        $stmt->execute([$id]);
        echo json_encode(["message" => "Entry deleted"]);
    }

} elseif ($resource === 'summary') {
    // Daily macro totals for a given date
    $date = $_GET['date'] ?? date('Y-m-d');
    $stmt = $pdo->prepare(
        "SELECT
            COALESCE(SUM(calories), 0) AS total_calories,
            COALESCE(SUM(protein),  0) AS total_protein,
            COALESCE(SUM(carbs),    0) AS total_carbs,
            COALESCE(SUM(fats),     0) AS total_fats,
            COUNT(*)                   AS meal_count
         FROM meals WHERE meal_date = ?"
    );
    $stmt->execute([$date]);
    echo json_encode($stmt->fetch());

} else {
    http_response_code(404);
    echo json_encode(["error" => "Unknown resource. Use: meals, progress, summary"]);
}
