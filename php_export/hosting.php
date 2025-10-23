<?php
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $name = htmlspecialchars($_POST['name'] ?? '');
    $email = htmlspecialchars($_POST['email'] ?? '');
    $plan = htmlspecialchars($_POST['plan'] ?? '');
    $coupon = htmlspecialchars($_POST['coupon'] ?? '');
    
    // SCHIMBĂ emailul cu al tău!
    $to = "admin@gamehost.ro";
    $subject = "Comandă Nouă - $plan";
    $message = "Nume: $name\nEmail: $email\nPlan: $plan\nCupon: $coupon";
    $headers = "From: noreply@gamehost.ro";
    
    @mail($to, $subject, $message, $headers);
    $success = true;
}
?>
<!DOCTYPE html>
<html lang="ro">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Gazduire Jocuri - GameHost</title>
    <link rel="stylesheet" href="css/style.css">
    <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
</head>
<body>
    <?php include 'includes/header.php'; ?>

    <section class="hosting-section">
        <div class="container">
            <h1 class="page-title">Gazduire Jocuri Premium</h1>
            <p class="page-subtitle">Alege planul perfect pentru serverul tău</p>

            <?php if (isset($success)): ?>
            <div class="alert alert-success">
                ✅ Comanda ta a fost trimisă! Te vom contacta în curând.
            </div>
            <?php endif; ?>

            <div class="coupon-box">
                <h3>🏷️ Ai un cupon de reducere?</h3>
                <div class="coupon-input-group">
                    <input type="text" id="couponCode" placeholder="Introdu codul (WELCOME20 sau GAMING50)" class="form-input">
                    <button onclick="applyCoupon()" class="btn btn-primary">Validează</button>
                </div>
                <div id="couponResult" class="coupon-result"></div>
            </div>

            <!-- CS 1.6 -->
            <div id="cs16" class="plans-category">
                <h2 class="category-title">Counter-Strike 1.6</h2>
                <div class="plans-grid">
                    <div class="plan-card">
                        <h3 class="plan-name">Starter</h3>
                        <div class="plan-price">
                            <span class="price">$9.99</span>
                            <span class="period">/lună</span>
                        </div>
                        <ul class="plan-features">
                            <li>✓ 10 sloturi</li>
                            <li>✓ SSD Storage</li>
                            <li>✓ DDoS Protection</li>
                            <li>✓ 24/7 Support</li>
                        </ul>
                        <button onclick="orderPlan('CS1.6 Starter', 9.99)" class="btn btn-primary btn-block">Comandă Acum</button>
                    </div>
                    <div class="plan-card plan-featured">
                        <div class="featured-badge">Popular</div>
                        <h3 class="plan-name">Professional</h3>
                        <div class="plan-price">
                            <span class="price">$19.99</span>
                            <span class="period">/lună</span>
                        </div>
                        <ul class="plan-features">
                            <li>✓ 20 sloturi</li>
                            <li>✓ SSD Storage</li>
                            <li>✓ DDoS Protection</li>
                            <li>✓ 24/7 Support</li>
                            <li>✓ Custom Plugins</li>
                        </ul>
                        <button onclick="orderPlan('CS1.6 Professional', 19.99)" class="btn btn-primary btn-block">Comandă Acum</button>
                    </div>
                    <div class="plan-card">
                        <h3 class="plan-name">Premium</h3>
                        <div class="plan-price">
                            <span class="price">$29.99</span>
                            <span class="period">/lună</span>
                        </div>
                        <ul class="plan-features">
                            <li>✓ 32 sloturi</li>
                            <li>✓ NVMe Storage</li>
                            <li>✓ DDoS Protection</li>
                            <li>✓ Priority Support</li>
                            <li>✓ Custom Plugins</li>
                            <li>✓ Fast Delivery</li>
                        </ul>
                        <button onclick="orderPlan('CS1.6 Premium', 29.99)" class="btn btn-primary btn-block">Comandă Acum</button>
                    </div>
                </div>
            </div>

            <!-- CS2 -->
            <div id="cs2" class="plans-category">
                <h2 class="category-title">Counter-Strike 2</h2>
                <div class="plans-grid">
                    <div class="plan-card">
                        <h3 class="plan-name">Starter</h3>
                        <div class="plan-price">
                            <span class="price">$14.99</span>
                            <span class="period">/lună</span>
                        </div>
                        <ul class="plan-features">
                            <li>✓ 10 sloturi</li>
                            <li>✓ SSD Storage</li>
                            <li>✓ DDoS Protection</li>
                            <li>✓ 24/7 Support</li>
                        </ul>
                        <button onclick="orderPlan('CS2 Starter', 14.99)" class="btn btn-primary btn-block">Comandă Acum</button>
                    </div>
                    <div class="plan-card plan-featured">
                        <div class="featured-badge">Popular</div>
                        <h3 class="plan-name">Professional</h3>
                        <div class="plan-price">
                            <span class="price">$24.99</span>
                            <span class="period">/lună</span>
                        </div>
                        <ul class="plan-features">
                            <li>✓ 20 sloturi</li>
                            <li>✓ SSD Storage</li>
                            <li>✓ DDoS Protection</li>
                            <li>✓ 24/7 Support</li>
                            <li>✓ Custom Maps</li>
                        </ul>
                        <button onclick="orderPlan('CS2 Professional', 24.99)" class="btn btn-primary btn-block">Comandă Acum</button>
                    </div>
                    <div class="plan-card">
                        <h3 class="plan-name">Premium</h3>
                        <div class="plan-price">
                            <span class="price">$39.99</span>
                            <span class="period">/lună</span>
                        </div>
                        <ul class="plan-features">
                            <li>✓ 32 sloturi</li>
                            <li>✓ NVMe Storage</li>
                            <li>✓ DDoS Protection</li>
                            <li>✓ Priority Support</li>
                            <li>✓ Custom Maps</li>
                            <li>✓ Fast Delivery</li>
                        </ul>
                        <button onclick="orderPlan('CS2 Premium', 39.99)" class="btn btn-primary btn-block">Comandă Acum</button>
                    </div>
                </div>
            </div>

            <!-- FiveM -->
            <div id="fivem" class="plans-category">
                <h2 class="category-title">FiveM (GTA V)</h2>
                <div class="plans-grid">
                    <div class="plan-card">
                        <h3 class="plan-name">Starter</h3>
                        <div class="plan-price">
                            <span class="price">$19.99</span>
                            <span class="period">/lună</span>
                        </div>
                        <ul class="plan-features">
                            <li>✓ 32 sloturi</li>
                            <li>✓ SSD Storage</li>
                            <li>✓ DDoS Protection</li>
                            <li>✓ 24/7 Support</li>
                        </ul>
                        <button onclick="orderPlan('FiveM Starter', 19.99)" class="btn btn-primary btn-block">Comandă Acum</button>
                    </div>
                    <div class="plan-card plan-featured">
                        <div class="featured-badge">Popular</div>
                        <h3 class="plan-name">Professional</h3>
                        <div class="plan-price">
                            <span class="price">$34.99</span>
                            <span class="period">/lună</span>
                        </div>
                        <ul class="plan-features">
                            <li>✓ 64 sloturi</li>
                            <li>✓ SSD Storage</li>
                            <li>✓ DDoS Protection</li>
                            <li>✓ 24/7 Support</li>
                            <li>✓ Custom Scripts</li>
                        </ul>
                        <button onclick="orderPlan('FiveM Professional', 34.99)" class="btn btn-primary btn-block">Comandă Acum</button>
                    </div>
                    <div class="plan-card">
                        <h3 class="plan-name">Premium</h3>
                        <div class="plan-price">
                            <span class="price">$49.99</span>
                            <span class="period">/lună</span>
                        </div>
                        <ul class="plan-features">
                            <li>✓ 128 sloturi</li>
                            <li>✓ NVMe Storage</li>
                            <li>✓ DDoS Protection</li>
                            <li>✓ Priority Support</li>
                            <li>✓ Custom Scripts</li>
                            <li>✓ Fast Delivery</li>
                        </ul>
                        <button onclick="orderPlan('FiveM Premium', 49.99)" class="btn btn-primary btn-block">Comandă Acum</button>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <!-- Modal -->
    <div id="orderModal" class="modal">
        <div class="modal-content">
            <span class="modal-close" onclick="closeModal()">&times;</span>
            <h2 class="modal-title">Finalizare Comandă</h2>
            <form method="POST" class="order-form">
                <input type="hidden" name="plan" id="orderPlan">
                <div class="form-group">
                    <label>Nume Complet</label>
                    <input type="text" name="name" required class="form-input">
                </div>
                <div class="form-group">
                    <label>Email</label>
                    <input type="email" name="email" required class="form-input">
                </div>
                <div class="form-group">
                    <label>Cupon (opțional)</label>
                    <input type="text" name="coupon" class="form-input">
                </div>
                <div class="order-summary">
                    <div class="summary-row">
                        <span>Plan:</span>
                        <span id="summaryPlan"></span>
                    </div>
                    <div class="summary-row">
                        <span>Preț:</span>
                        <span id="summaryPrice" class="price-highlight"></span>
                    </div>
                </div>
                <button type="submit" class="btn btn-primary btn-block">Trimite Comandă</button>
            </form>
        </div>
    </div>

    <?php include 'includes/footer.php'; ?>
    <script src="js/script.js"></script>
</body>
</html>
