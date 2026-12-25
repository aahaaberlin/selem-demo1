<?php
// Sends the contact form to the office mailbox. Needs PHP hosting with mail().
header('Content-Type: application/json');
$to   = 'info@selem-eurotech.de';
$from = 'info@selem-eurotech.de';
function done($code, $ok) { http_response_code($code); echo json_encode(['ok' => $ok]); exit; }
if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') done(405, false);
if (!empty($_POST['website'])) done(200, true); // hidden field that only bots fill in
foreach (['name', 'email', 'message'] as $k) if (!is_string($_POST[$k] ?? null)) done(422, false);
$name  = trim(preg_replace('/[\r\n\0]+/', ' ', $_POST['name']));
$email = trim($_POST['email']);
$msg   = trim($_POST['message']);
if ($name === '' || strlen($name) > 200 || $msg === '' || strlen($msg) > 8000 || !filter_var($email, FILTER_VALIDATE_EMAIL)) done(422, false);
$body = "Name: $name\nEmail: $email\n\n$msg\n";
$head = "From: SELEM Eurotech website <$from>\r\nReply-To: $email\r\nContent-Type: text/plain; charset=UTF-8";
$sent = mail($to, 'New message from the website', $body, $head);
done($sent ? 200 : 500, $sent);
