<?php
session_start();

// Verifică dacă utilizatorul este logat
if (!isset($_SESSION['user_logged_in'])) {
    header('Location: clientarea.php');
    exit;
}

// Logout
if (isset($_GET['logout'])) {
    session_destroy();
    header('Location: index.php');
    exit;
}

$user_name = $_SESSION['user_name'] ?? 'Utilizator';
$user_email = $_SESSION['user_email'] ?? '';
?>
<!DOCTYPE html>
<html lang="ro">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My Account - GameHost</title>
    <link rel="stylesheet" href="css/style.css">
    <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
    <style>
        .account-tabs {
            display: flex;
            justify-content: center;
            gap: 20px;
            margin-bottom: 40px;
            flex-wrap: wrap;
        }
        .account-tab {
            padding: 12px 30px;
            background: rgba(26, 0, 0, 0.5);
            border: 1px solid rgba(255, 51, 102, 0.2);
            border-radius: 8px;
            color: #ccc;
            cursor: pointer;
            transition: all 0.3s;
            font-weight: 600;
        }
        .account-tab.active {
            background: #ff3366;
            color: white;
            border-color: #ff3366;
        }
        .account-content {
            display: none;
        }
        .account-content.active {
            display: block;
        }
        .info-row {
            display: flex;
            justify-content: space-between;
            padding: 15px 0;
            border-bottom: 1px solid rgba(255, 255, 255, 0.1);
        }
        .info-label {
            color: #aaa;
            font-weight: 500;
        }
        .info-value {
            color: #fff;
            font-weight: 600;
        }
    </style>
</head>
<body>
    <?php include 'includes/header.php'; ?>

    <section class="hosting-section">
        <div class="container">
            <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;margin-bottom:40px;">
                <div>
                    <h1 class="page-title" style="padding-top:120px;margin-bottom:10px;">My Account</h1>
                    <p class="page-subtitle" style="margin-bottom:0;">Bine ai venit, <?php echo htmlspecialchars($user_name); ?>!</p>
                </div>
                <a href="?logout" class="btn btn-outline" style="margin-top:20px;">Logout</a>
            </div>

            <div class="account-tabs">
                <div class="account-tab active" onclick="switchContent('profile')">Profil</div>
                <div class="account-tab" onclick="switchContent('orders')">Comenzi</div>
                <div class="account-tab" onclick="switchContent('servers')">Servere</div>
                <div class="account-tab" onclick="switchContent('tickets')">Tickets</div>
            </div>

            <div style="max-width: 900px; margin: 0 auto;">
                <!-- Profile Content -->
                <div class="account-content active" id="content-profile">
                    <div class="plan-card">
                        <h2 style="color:#ff3366;margin-bottom:30px;">Informații Profil</h2>
                        <div class="info-row">
                            <span class="info-label">Username:</span>
                            <span class="info-value"><?php echo htmlspecialchars($user_name); ?></span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Email:</span>
                            <span class="info-value"><?php echo htmlspecialchars($user_email); ?></span>
                        </div>
                        <div class="info-row">
                            <span class="info-label">Membru din:</span>
                            <span class="info-value"><?php echo date('d.m.Y'); ?></span>
                        </div>
                        <div class="info-row" style="border-bottom:none;">
                            <span class="info-label">Status:</span>
                            <span class="info-value" style="color:#00ff88;">✓ Activ</span>
                        </div>
                    </div>
                </div>

                <!-- Orders Content -->
                <div class="account-content" id="content-orders">
                    <div class="plan-card" style="text-align:center;padding:60px 40px;">
                        <div style="font-size:64px;margin-bottom:20px;">📦</div>
                        <h3 style="color:#ff3366;margin-bottom:15px;font-size:24px;">Nu ai comenzi încă</h3>
                        <p style="color:#aaa;margin-bottom:30px;">Începe prin a comanda un plan de hosting!</p>
                        <a href="hosting.php" class="btn btn-primary">Vezi Planuri</a>
                    </div>
                </div>

                <!-- Servers Content -->
                <div class="account-content" id="content-servers">
                    <div class="plan-card" style="text-align:center;padding:60px 40px;">
                        <div style="font-size:64px;margin-bottom:20px;">🖥️</div>
                        <h3 style="color:#ff3366;margin-bottom:15px;font-size:24px;">Nu ai servere active</h3>
                        <p style="color:#aaa;margin-bottom:30px;">Comandă un server pentru a-l gestiona aici!</p>
                        <a href="hosting.php" class="btn btn-primary">Comandă Server</a>
                    </div>
                </div>

                <!-- Tickets Content -->
                <div class="account-content" id="content-tickets">
                    <div class="plan-card">
                        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:30px;flex-wrap:wrap;">
                            <h2 style="color:#ff3366;margin:0;">Tickete Suport</h2>
                            <a href="contact.php" class="btn btn-primary btn-sm">Ticket Nou</a>
                        </div>
                        <div style="text-align:center;padding:40px 20px;">
                            <div style="font-size:64px;margin-bottom:20px;">💬</div>
                            <p style="color:#aaa;">Nu ai tickete deschise momentan.</p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <?php include 'includes/footer.php'; ?>
    
    <script>
        function switchContent(content) {
            // Update tabs
            document.querySelectorAll('.account-tab').forEach(t => t.classList.remove('active'));
            event.target.classList.add('active');
            
            // Update content
            document.querySelectorAll('.account-content').forEach(c => c.classList.remove('active'));
            document.getElementById('content-' + content).classList.add('active');
        }
    </script>
</body>
</html>
