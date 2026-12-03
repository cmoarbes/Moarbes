<?php
// Briefing sign-up: emails the address to the firm. Requires PHP on the IONOS plan.
$to   = 'DC@moarbes.com';
$from = 'website@moarbes.com'; // must be a mailbox on the moarbes.com domain, or IONOS may not deliver it

$ok = false;
if ($_SERVER['REQUEST_METHOD'] === 'POST' && empty($_POST['website'])) {
    $email = filter_var(trim($_POST['email'] ?? ''), FILTER_VALIDATE_EMAIL);
    if ($email) {
        $body = "New Briefing sign-up from moarbes.com\n\nEmail: $email\nDate: " . gmdate('Y-m-d H:i') . " UTC\nPage: " . ($_SERVER['HTTP_REFERER'] ?? '') . "\n";
        $headers = "From: Moarbes LLP website <$from>\r\nContent-Type: text/plain; charset=utf-8\r\n";
        $ok = mail($to, 'Briefing sign-up: ' . $email, $body, $headers);
    }
}
http_response_code($ok ? 200 : 400);
?><!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex">
<title><?= $ok ? 'Thank you' : 'Please try again' ?> · Moarbes LLP</title>
<link rel="icon" href="assets/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="assets/fonts.css">
<style>body{margin:0;font-family:'DM Sans',system-ui,sans-serif;color:#0A0A0A;background:#fff}main{max-width:720px;margin:0 auto;padding:12vh 24px}a{color:#0A0A0A}.logo{font-weight:900;font-size:36px;letter-spacing:-.04em;text-decoration:none}.logo span{color:#E4402C}h1{font-size:clamp(40px,6vw,64px);letter-spacing:-.04em;line-height:1;margin:48px 0 16px}p{font-size:19px;line-height:1.55;color:#4A4A4A}</style>
</head><body><main>
<a class="logo" href="/">moarbes<span>.</span></a>
<?php if ($ok): ?>
<h1>Thank you<span style="color:#E4402C">.</span></h1><p>You will receive the Briefing at the address you gave us. You can ask us to stop at any time by writing to DC@moarbes.com.</p>
<?php else: ?>
<h1>Please try again<span style="color:#E4402C">.</span></h1><p>We could not register that address. Check it and try again, or write to us at <a href="mailto:DC@moarbes.com">DC@moarbes.com</a>.</p>
<?php endif; ?>
<p><a href="/">Back to the homepage</a></p>
</main></body></html>
