#!/bin/bash
# Script pentru completarea fișierelor lipsă

echo "Creez fișierele PHP lipsă..."

# hosting.php - versiune completă cu toate planurile
cat > hosting.php << 'PHPHOST'
<?php
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $to = "admin@gamehost.ro"; // SCHIMBĂ CU EMAILUL TĂU!
    $subject = "Comandă - " . htmlspecialchars($_POST['plan']);
    $message = "Nume: " . htmlspecialchars($_POST['name']) . "\nEmail: " . htmlspecialchars($_POST['email']) . "\nPlan: " . htmlspecialchars($_POST['plan']) . "\nCupon: " . htmlspecialchars($_POST['coupon']);
    mail($to, $subject, $message, "From: noreply@gamehost.ro");
    $success = true;
}
?>
<!DOCTYPE html>
<html lang="ro">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Planuri Hosting - GameHost</title>
    <link rel="stylesheet" href="css/style.css">
    <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
</head>
<body>
    <?php include 'includes/header.php'; ?>
    <section class="hosting-section">
        <div class="container">
            <h1 class="page-title">Planuri Hosting</h1>
            <p class="page-subtitle">Alege planul perfect</p>
            <?php if(isset($success)): ?><div class="alert alert-success">✅ Comandă trimisă!</div><?php endif; ?>
            <div class="coupon-box">
                <h3>🏷️ Cupon reducere?</h3>
                <div class="coupon-input-group">
                    <input type="text" id="couponCode" placeholder="WELCOME20 sau GAMING50" class="form-input">
                    <button onclick="applyCoupon()" class="btn btn-primary">Validează</button>
                </div>
                <div id="couponResult"></div>
            </div>
            <div id="cs16" class="plans-category">
                <h2 class="category-title">CS 1.6</h2>
                <div class="plans-grid">
                    <div class="plan-card">
                        <h3 class="plan-name">Starter</h3>
                        <div class="plan-price"><span class="price">$9.99</span><span class="period">/lună</span></div>
                        <ul class="plan-features"><li>✓ 10 sloturi</li><li>✓ SSD Storage</li><li>✓ DDoS Protection</li><li>✓ 24/7 Support</li></ul>
                        <button onclick="orderPlan('CS1.6 Starter',9.99)" class="btn btn-primary btn-block">Comandă</button>
                    </div>
                    <div class="plan-card plan-featured">
                        <div class="featured-badge">Popular</div>
                        <h3 class="plan-name">Pro</h3>
                        <div class="plan-price"><span class="price">$19.99</span><span class="period">/lună</span></div>
                        <ul class="plan-features"><li>✓ 20 sloturi</li><li>✓ SSD</li><li>✓ DDoS</li><li>✓ Support</li><li>✓ Custom Plugins</li></ul>
                        <button onclick="orderPlan('CS1.6 Pro',19.99)" class="btn btn-primary btn-block">Comandă</button>
                    </div>
                    <div class="plan-card">
                        <h3 class="plan-name">Premium</h3>
                        <div class="plan-price"><span class="price">$29.99</span><span class="period">/lună</span></div>
                        <ul class="plan-features"><li>✓ 32 sloturi</li><li>✓ NVMe</li><li>✓ DDoS</li><li>✓ Priority</li><li>✓ Plugins</li><li>✓ Fast</li></ul>
                        <button onclick="orderPlan('CS1.6 Premium',29.99)" class="btn btn-primary btn-block">Comandă</button>
                    </div>
                </div>
            </div>
            <div id="cs2" class="plans-category">
                <h2 class="category-title">CS2</h2>
                <div class="plans-grid">
                    <div class="plan-card">
                        <h3 class="plan-name">Starter</h3>
                        <div class="plan-price"><span class="price">$14.99</span><span class="period">/lună</span></div>
                        <ul class="plan-features"><li>✓ 10 sloturi</li><li>✓ SSD</li><li>✓ DDoS</li><li>✓ Support</li></ul>
                        <button onclick="orderPlan('CS2 Starter',14.99)" class="btn btn-primary btn-block">Comandă</button>
                    </div>
                    <div class="plan-card plan-featured">
                        <div class="featured-badge">Popular</div>
                        <h3 class="plan-name">Pro</h3>
                        <div class="plan-price"><span class="price">$24.99</span><span class="period">/lună</span></div>
                        <ul class="plan-features"><li>✓ 20 sloturi</li><li>✓ SSD</li><li>✓ DDoS</li><li>✓ Support</li><li>✓ Maps</li></ul>
                        <button onclick="orderPlan('CS2 Pro',24.99)" class="btn btn-primary btn-block">Comandă</button>
                    </div>
                    <div class="plan-card">
                        <h3 class="plan-name">Premium</h3>
                        <div class="plan-price"><span class="price">$39.99</span><span class="period">/lună</span></div>
                        <ul class="plan-features"><li>✓ 32 sloturi</li><li>✓ NVMe</li><li>✓ DDoS</li><li>✓ Priority</li><li>✓ Maps</li><li>✓ Fast</li></ul>
                        <button onclick="orderPlan('CS2 Premium',39.99)" class="btn btn-primary btn-block">Comandă</button>
                    </div>
                </div>
            </div>
            <div id="fivem" class="plans-category">
                <h2 class="category-title">FiveM</h2>
                <div class="plans-grid">
                    <div class="plan-card">
                        <h3 class="plan-name">Starter</h3>
                        <div class="plan-price"><span class="price">$19.99</span><span class="period">/lună</span></div>
                        <ul class="plan-features"><li>✓ 32 sloturi</li><li>✓ SSD</li><li>✓ DDoS</li><li>✓ Support</li></ul>
                        <button onclick="orderPlan('FiveM Starter',19.99)" class="btn btn-primary btn-block">Comandă</button>
                    </div>
                    <div class="plan-card plan-featured">
                        <div class="featured-badge">Popular</div>
                        <h3 class="plan-name">Pro</h3>
                        <div class="plan-price"><span class="price">$34.99</span><span class="period">/lună</span></div>
                        <ul class="plan-features"><li>✓ 64 sloturi</li><li>✓ SSD</li><li>✓ DDoS</li><li>✓ Support</li><li>✓ Scripts</li></ul>
                        <button onclick="orderPlan('FiveM Pro',34.99)" class="btn btn-primary btn-block">Comandă</button>
                    </div>
                    <div class="plan-card">
                        <h3 class="plan-name">Premium</h3>
                        <div class="plan-price"><span class="price">$49.99</span><span class="period">/lună</span></div>
                        <ul class="plan-features"><li>✓ 128 sloturi</li><li>✓ NVMe</li><li>✓ DDoS</li><li>✓ Priority</li><li>✓ Scripts</li><li>✓ Fast</li></ul>
                        <button onclick="orderPlan('FiveM Premium',49.99)" class="btn btn-primary btn-block">Comandă</button>
                    </div>
                </div>
            </div>
        </div>
    </section>
    <div id="orderModal" class="modal">
        <div class="modal-content">
            <span class="modal-close" onclick="closeModal()">&times;</span>
            <h2 class="modal-title">Comandă</h2>
            <form method="POST">
                <input type="hidden" name="plan" id="orderPlan">
                <div class="form-group"><label>Nume</label><input type="text" name="name" required class="form-input"></div>
                <div class="form-group"><label>Email</label><input type="email" name="email" required class="form-input"></div>
                <div class="form-group"><label>Cupon</label><input type="text" name="coupon" class="form-input"></div>
                <div class="order-summary">
                    <div class="summary-row"><span>Plan:</span><span id="summaryPlan"></span></div>
                    <div class="summary-row"><span>Preț:</span><span id="summaryPrice" class="price-highlight"></span></div>
                </div>
                <button type="submit" class="btn btn-primary btn-block">Trimite</button>
            </form>
        </div>
    </div>
    <?php include 'includes/footer.php'; ?>
    <script src="js/script.js"></script>
</body>
</html>
PHPHOST

# contact.php
cat > contact.php << 'PHPCONT'
<?php
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $to = "admin@gamehost.ro";
    mail($to, "Contact - ".htmlspecialchars($_POST['subject']), "Nume: ".htmlspecialchars($_POST['name'])."\nEmail: ".htmlspecialchars($_POST['email'])."\n\n".htmlspecialchars($_POST['message']), "From: ".htmlspecialchars($_POST['email']));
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
            <?php if(isset($success)): ?><div class="alert alert-success">✅ Mesaj trimis!</div><?php endif; ?>
            <div style="max-width:700px;margin:0 auto;">
                <div class="plan-card" style="margin-bottom:40px;">
                    <h2 style="margin-bottom:20px;">📧 Formular Contact</h2>
                    <form method="POST">
                        <div class="form-group"><label>Nume</label><input type="text" name="name" required class="form-input"></div>
                        <div class="form-group"><label>Email</label><input type="email" name="email" required class="form-input"></div>
                        <div class="form-group"><label>Subiect</label><input type="text" name="subject" required class="form-input"></div>
                        <div class="form-group"><label>Mesaj</label><textarea name="message" required class="form-input" rows="6" style="resize:vertical;font-family:inherit;"></textarea></div>
                        <button type="submit" class="btn btn-primary btn-block">Trimite</button>
                    </form>
                </div>
                <div class="features-grid" style="grid-template-columns:1fr;">
                    <div class="feature-card"><div class="feature-icon">📧</div><h3>Email</h3><p>support@gamehost.ro</p></div>
                    <div class="feature-card"><div class="feature-icon">📞</div><h3>Telefon</h3><p>+40 123 456 789</p></div>
                    <div class="feature-card"><div class="feature-icon">🕐</div><h3>Program</h3><p>24/7 Non-stop</p></div>
                </div>
            </div>
        </div>
    </section>
    <?php include 'includes/footer.php'; ?>
</body>
</html>
PHPCONT

# asistenta.php
cat > asistenta.php << 'PHPASIS'
<!DOCTYPE html>
<html lang="ro">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Asistență - GameHost</title>
    <link rel="stylesheet" href="css/style.css">
    <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
</head>
<body>
    <?php include 'includes/header.php'; ?>
    <section class="hosting-section">
        <div class="container">
            <h1 class="page-title">Asistență</h1>
            <p class="page-subtitle">Întrebări frecvente</p>
            <div style="max-width:900px;margin:0 auto;">
                <h2 style="color:#ff3366;margin-bottom:40px;text-align:center;">FAQ</h2>
                <div class="plan-card" style="margin-bottom:20px;"><h3 style="color:#ff3366;">Cât durează livrarea?</h3><p style="color:#ccc;">Maxim 5 minute după plată.</p></div>
                <div class="plan-card" style="margin-bottom:20px;"><h3 style="color:#ff3366;">Metode de plată?</h3><p style="color:#ccc;">PayPal, Card, Transfer bancar.</p></div>
                <div class="plan-card" style="margin-bottom:20px;"><h3 style="color:#ff3366;">Pot schimba planul?</h3><p style="color:#ccc;">Da, upgrade/downgrade oricând.</p></div>
                <div class="plan-card" style="margin-bottom:20px;"><h3 style="color:#ff3366;">Protecție DDoS?</h3><p style="color:#ccc;">Da, protecție 24/7 inclusă.</p></div>
                <div class="plan-card" style="margin-bottom:20px;"><h3 style="color:#ff3366;">Garanție rambursare?</h3><p style="color:#ccc;">Da, 7 zile garanție.</p></div>
                <div style="text-align:center;margin-top:60px;">
                    <h2 style="color:#ff3366;margin-bottom:20px;">Nu ai găsit răspuns?</h2>
                    <p style="color:#ccc;margin-bottom:30px;">Contactează-ne și te ajutăm!</p>
                    <a href="contact.php" class="btn btn-primary">Contact</a>
                </div>
            </div>
        </div>
    </section>
    <?php include 'includes/footer.php'; ?>
</body>
</html>
PHPASIS

echo "✅ Toate fișierele PHP create!"
echo "Site-ul este complet și gata de încărcat pe FTP!"
