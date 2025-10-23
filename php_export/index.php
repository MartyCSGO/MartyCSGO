<!DOCTYPE html>
<html lang="ro">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>GameHost - Gazduire Servere Gaming Premium</title>
    <link rel="stylesheet" href="css/style.css">
    <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
</head>
<body>
    <?php include 'includes/header.php'; ?>

    <section class="hero-section">
        <div class="hero-bg-effect"></div>
        <div class="container">
            <h1 class="hero-title animate-float">Gazduire Servere Gaming Premium</h1>
            <p class="hero-subtitle">Cele mai bune servere pentru CS 1.6, CS2 și FiveM cu performanțe maxime și suport non-stop</p>
            <div class="hero-buttons">
                <a href="hosting.php" class="btn btn-primary">Începe Acum</a>
                <a href="asistenta.php" class="btn btn-outline">Afla Mai Multe</a>
            </div>
        </div>
    </section>

    <section class="features-section">
        <div class="container">
            <h2 class="section-title">De ce să ne alegi?</h2>
            <div class="features-grid">
                <div class="feature-card">
                    <div class="feature-icon">⚡</div>
                    <h3>Performanță Maximă</h3>
                    <p>Hardware de ultimă generație cu SSD și NVMe</p>
                </div>
                <div class="feature-card">
                    <div class="feature-icon">🛡️</div>
                    <h3>Protecție DDoS</h3>
                    <p>Protecție avansată împotriva atacurilor 24/7</p>
                </div>
                <div class="feature-card">
                    <div class="feature-icon">🕐</div>
                    <h3>Suport 24/7</h3>
                    <p>Echipă dedicată gata să te ajute oricând</p>
                </div>
                <div class="feature-card">
                    <div class="feature-icon">🖥️</div>
                    <h3>Livrare Instantă</h3>
                    <p>Server pregătit în maxim 5 minute</p>
                </div>
                <div class="feature-card">
                    <div class="feature-icon">🏆</div>
                    <h3>Calitate Premium</h3>
                    <p>Configurații personalizate și optimizate</p>
                </div>
                <div class="feature-card">
                    <div class="feature-icon">👥</div>
                    <h3>Comunitate Mare</h3>
                    <p>Alătură-te miilor de jucători mulțumiți</p>
                </div>
            </div>
        </div>
    </section>

    <section class="games-section">
        <div class="container">
            <h2 class="section-title">Jocuri Suportate</h2>
            <div class="games-grid">
                <a href="hosting.php#cs16" class="game-card" style="background-image: url('images/cs16.jpg')">
                    <div class="game-card-overlay"></div>
                    <div class="game-card-content">
                        <h3 class="game-title">CS 1.6</h3>
                        <p class="game-subtitle">Counter-Strike 1.6</p>
                        <button class="btn btn-primary btn-sm">Vezi Planuri</button>
                    </div>
                </a>
                <a href="hosting.php#cs2" class="game-card" style="background-image: url('images/cs2.jpg')">
                    <div class="game-card-overlay"></div>
                    <div class="game-card-content">
                        <h3 class="game-title">CS2</h3>
                        <p class="game-subtitle">Counter-Strike 2</p>
                        <button class="btn btn-primary btn-sm">Vezi Planuri</button>
                    </div>
                </a>
                <a href="hosting.php#fivem" class="game-card" style="background-image: url('images/fivem.jpg')">
                    <div class="game-card-overlay"></div>
                    <div class="game-card-content">
                        <h3 class="game-title">FiveM</h3>
                        <p class="game-subtitle">GTA V Multiplayer</p>
                        <button class="btn btn-primary btn-sm">Vezi Planuri</button>
                    </div>
                </a>
            </div>
        </div>
    </section>

    <?php include 'includes/footer.php'; ?>
    <script src="js/script.js"></script>
</body>
</html>
