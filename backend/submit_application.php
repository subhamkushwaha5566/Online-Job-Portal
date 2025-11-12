<?php
// <?php
header('Content-Type: application/json');
require_once 'db.php'; // Make sure this connects to your database

$response = ['success' => false, 'message' => ''];

try {
    // Get form data
    $job_id = $_POST['job_id'] ?? null;
    $fullname = $_POST['applicantName'] ?? '';
    $email = $_POST['applicantEmail'] ?? '';
    $phone = $_POST['applicantPhone'] ?? '';
    $cover_letter = $_POST['coverLetter'] ?? '';
    $resume_path = '';

    // Handle resume upload
    if (isset($_FILES['resume']) && $_FILES['resume']['error'] === UPLOAD_ERR_OK) {
        $allowed = ['pdf', 'doc', 'docx'];
        $ext = strtolower(pathinfo($_FILES['resume']['name'], PATHINFO_EXTENSION));
        if (in_array($ext, $allowed)) {
            $upload_dir = __DIR__ . '/uploads/';
            if (!is_dir($upload_dir)) mkdir($upload_dir, 0777, true);
            $filename = uniqid('resume_') . '.' . $ext;
            $target = $upload_dir . $filename;
            if (move_uploaded_file($_FILES['resume']['tmp_name'], $target)) {
                $resume_path = 'backend/uploads/' . $filename;
            } else {
                throw new Exception('Failed to upload resume.');
            }
        } else {
            throw new Exception('Invalid resume file type.');
        }
    }

    // Insert application into database
    $stmt = $pdo->prepare("INSERT INTO applications (job_id, fullname, email, phone, cover_letter, resume_path) VALUES (?, ?, ?, ?, ?, ?)");
    $stmt->execute([$job_id, $fullname, $email, $phone, $cover_letter, $resume_path]);

    $response['success'] = true;
    $response['message'] = 'Application submitted successfully!';
} catch (Exception $e) {
    $response['message'] = $e->getMessage();
}

echo json_encode($response);