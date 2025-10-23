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
            <h1 class="page-title">Centrul de Asistență</h1>
            <p class="page-subtitle">Găsește răspunsuri la întrebările tale</p>

            <div style="max-width: 900px; margin: 0 auto;">
                <h2 style="color: #ff3366; margin-bottom: 40px; text-align: center;">Întrebări Frecvente</h2>
                
                <div class="plan-card" style="margin-bottom: 20px;">
                    <h3 style="color: #ff3366;">Cât durează livrarea serverului?</h3>
                    <p style="color: #ccc;">Serverul tău va fi pregătit și livrat automat în maxim 5 minute după confirmarea plății.</p>
                </div>

                <div class="plan-card" style="margin-bottom: 20px;">
                    <h3 style="color: #ff3366;">Ce metode de plată acceptați?</h3>
                    <p style="color: #ccc;">Acceptăm plăți prin PayPal, card de credit/debit și alte metode electronice de plată.</p>
                </div>

                <div class="plan-card" style="margin-bottom: 20px;">
                    <h3 style="color: #ff3366;">Pot schimba planul după achiziție?</h3>
                    <p style="color: #ccc;">Da, poți face upgrade sau downgrade la planul tău oricând din panoul de administrare.</p>
                </div>

                <div class="plan-card" style="margin-bottom: 20px;">
                    <h3 style="color: #ff3366;">Oferiți protecție împotriva atacurilor DDoS?</h3>
                    <p style="color: #ccc;">Da, toate serverele noastre beneficiază de protecție avansată DDoS 24/7.</p>
                </div>

                <div class="plan-card" style="margin-bottom: 20px;">
                    <h3 style="color: #ff3366;">Cum pot instala plugin-uri sau mod-uri custom?</h3>
                    <p style="color: #ccc;">Poți instala plugin-uri și mod-uri prin FTP sau prin panoul de control. Echipa noastră te poate ajuta cu instalarea.</p>
                </div>

                <div class="plan-card" style="margin-bottom: 20px;">
                    <h3 style="color: #ff3366;">Există o garanție de rambursare?</h3>
                    <p style="color: #ccc;">Da, oferim o garanție de rambursare de 7 zile dacă nu ești mulțumit de serviciile noastre.</p>
                </div>

                <div style="text-align: center; margin-top: 60px;">
                    <h2 style="color: #ff3366; margin-bottom: 20px;">Nu ai găsit răspuns?</h2>
                    <p style="color: #ccc; margin-bottom: 30px;">Contactează-ne și te vom ajuta!</p>
                    <a href="contact.php" class="btn btn-primary">Contactează-ne</a>
                </div>
            </div>
        </div>
    </section>

    <?php include 'includes/footer.php'; ?>
    <script src="js/script.js"></script>
</body>
</html>
