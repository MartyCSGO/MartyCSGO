<?php
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $name = htmlspecialchars($_POST['name'] ?? '');
    $email = htmlspecialchars($_POST['email'] ?? '');
    $subject = htmlspecialchars($_POST['subject'] ?? '');
    $message = htmlspecialchars($_POST['message'] ?? '');
    
    $to = "admin@gamehost.ro";
    $email_subject = "Contact - $subject";
    $email_body = "Nume: $name\nEmail: $email\n\nMesaj:\n$message";
    $headers = "From: $email";
    
    @mail($to, $email_subject, $email_body, $headers);
    $success = true;
}
?>
<!DOCTYPE html>
<html lang="ro">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Contact - GameHost</title>
    <link rel="stylesheet" href="css/style.css">
    <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
</head>
<body>
    <?php include 'includes/header.php'; ?>

    <section class="hosting-section">
        <div class="container">
            <h1 class="page-title">Contact</h1>
            <p class="page-subtitle">Suntem aici să te ajutăm!</p>

            <?php if (isset($success)): ?>
            <div class="alert alert-success">
                ✅ Mesajul tău a fost trimis! Te vom contacta în curând.
            </div>
            <?php endif; ?>

            <div style="max-width: 700px; margin: 0 auto;">
                <div class="plan-card" style="margin-bottom: 40px;">
                    <h2 style="margin-bottom: 20px;">📧 Formular Contact</h2>
                    <form method="POST">
                        <div class="form-group">
                            <label>Nume Complet</label>
                            <input type="text" name="name" required class="form-input">
                        </div>
                        <div class="form-group">
                            <label>Email</label>
                            <input type="email" name="email" required class="form-input">
                        </div>
                        <div class="form-group">
                            <label>Subiect</label>
                            <input type="text" name="subject" required class="form-input">
                        </div>
                        <div class="form-group">
                            <label>Mesaj</label>
                            <textarea name="message" required class="form-input" rows="6" style="resize: vertical; font-family: inherit;"></textarea>
                        </div>
                        <button type="submit" class="btn btn-primary btn-block">Trimite Mesaj</button>
                    </form>
                </div>

                <div class="features-grid" style="grid-template-columns: 1fr;">
                    <div class="feature-card">
                        <div class="feature-icon">📧</div>
                        <h3>Email</h3>
                        <p>support@gamehost.ro</p>
                    </div>
                    <div class="feature-card">
                        <div class="feature-icon">📞</div>
                        <h3>Telefon</h3>
                        <p>+40 123 456 789</p>
                    </div>
                    <div class="feature-card">
                        <div class="feature-icon">🕐</div>
                        <h3>Program</h3>
                        <p>24/7 - Non-stop</p>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <?php include 'includes/footer.php'; ?>
    <script src="js/script.js"></script>
</body>
</html>
