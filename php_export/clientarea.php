<?php
session_start();

// Dacă utilizatorul este deja logat, redirect la my-account
if (isset($_SESSION['user_logged_in'])) {
    header('Location: my-account.php');
    exit;
}

$error = '';
$success = '';

// Login
if (isset($_POST['login'])) {
    $email = htmlspecialchars($_POST['email']);
    $password = $_POST['password'];
    
    // Simplu exemplu - în producție folosește o bază de date reală
    // Pentru demo, acceptăm orice email/parolă
    if (!empty($email) && !empty($password)) {
        $_SESSION['user_logged_in'] = true;
        $_SESSION['user_email'] = $email;
        $_SESSION['user_name'] = explode('@', $email)[0];
        header('Location: my-account.php');
        exit;
    } else {
        $error = 'Completează toate câmpurile!';
    }
}

// Register
if (isset($_POST['register'])) {
    $username = htmlspecialchars($_POST['username']);
    $email = htmlspecialchars($_POST['email']);
    $password = $_POST['password'];
    
    if (!empty($username) && !empty($email) && !empty($password)) {
        // În producție, salvează în baza de date
        $_SESSION['user_logged_in'] = true;
        $_SESSION['user_email'] = $email;
        $_SESSION['user_name'] = $username;
        header('Location: my-account.php');
        exit;
    } else {
        $error = 'Completează toate câmpurile!';
    }
}
?>
<!DOCTYPE html>
<html lang="ro">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Clientarea - GameHost</title>
    <link rel="stylesheet" href="css/style.css">
    <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=Inter:wght@300;400;500;600&display=swap" rel="stylesheet">
    <style>
        .auth-tabs {
            display: flex;
            justify-content: center;
            gap: 20px;
            margin-bottom: 40px;
        }
        .auth-tab {
            padding: 15px 40px;
            background: rgba(26, 0, 0, 0.5);
            border: 1px solid rgba(255, 51, 102, 0.2);
            border-radius: 8px;
            color: #ccc;
            cursor: pointer;
            transition: all 0.3s;
            font-weight: 600;
        }
        .auth-tab.active {
            background: #ff3366;
            color: white;
            border-color: #ff3366;
            box-shadow: 0 0 20px rgba(255, 51, 102, 0.5);
        }
        .auth-form {
            display: none;
        }
        .auth-form.active {
            display: block;
        }
    </style>
</head>
<body>
    <?php include 'includes/header.php'; ?>

    <section class="hosting-section">
        <div class="container">
            <h1 class="page-title">Clientarea</h1>
            <p class="page-subtitle">Autentifică-te sau înregistrează-te pentru a continua</p>

            <?php if ($error): ?>
                <div class="alert" style="background:rgba(255,0,0,0.2);border:1px solid #ff3366;color:#ff3366;max-width:600px;margin:0 auto 30px;">
                    ⚠️ <?php echo $error; ?>
                </div>
            <?php endif; ?>

            <div style="max-width: 500px; margin: 0 auto;">
                <div class="auth-tabs">
                    <div class="auth-tab active" onclick="switchTab('login')" id="tab-login">Login</div>
                    <div class="auth-tab" onclick="switchTab('register')" id="tab-register">Register</div>
                </div>

                <!-- Login Form -->
                <div class="auth-form active" id="form-login">
                    <div class="plan-card">
                        <h2 style="color:#ff3366;margin-bottom:30px;text-align:center;">Autentificare</h2>
                        <form method="POST">
                            <div class="form-group">
                                <label>Email</label>
                                <input type="email" name="email" required class="form-input" placeholder="exemplu@email.com">
                            </div>
                            <div class="form-group">
                                <label>Parolă</label>
                                <input type="password" name="password" required class="form-input" placeholder="••••••••">
                            </div>
                            <button type="submit" name="login" class="btn btn-primary btn-block">
                                Autentifică-te
                            </button>
                        </form>
                    </div>
                </div>

                <!-- Register Form -->
                <div class="auth-form" id="form-register">
                    <div class="plan-card">
                        <h2 style="color:#ff3366;margin-bottom:30px;text-align:center;">Înregistrare</h2>
                        <form method="POST">
                            <div class="form-group">
                                <label>Username</label>
                                <input type="text" name="username" required class="form-input" placeholder="Alege un username">
                            </div>
                            <div class="form-group">
                                <label>Email</label>
                                <input type="email" name="email" required class="form-input" placeholder="exemplu@email.com">
                            </div>
                            <div class="form-group">
                                <label>Parolă</label>
                                <input type="password" name="password" required class="form-input" placeholder="••••••••">
                            </div>
                            <button type="submit" name="register" class="btn btn-primary btn-block">
                                Înregistrează-te
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    </section>

    <?php include 'includes/footer.php'; ?>
    
    <script>
        function switchTab(tab) {
            // Update tabs
            document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
            document.getElementById('tab-' + tab).classList.add('active');
            
            // Update forms
            document.querySelectorAll('.auth-form').forEach(f => f.classList.remove('active'));
            document.getElementById('form-' + tab).classList.add('active');
        }
    </script>
</body>
</html>
