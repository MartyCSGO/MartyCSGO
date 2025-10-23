<?php if(!isset($_SESSION)) { session_start(); } ?>
<header>
    <div class="container">
        <div class="header-content">
            <a href="index.php" class="logo">🖥️ GameHost</a>
            <nav>
                <ul>
                    <li><a href="index.php">Acasa</a></li>
                    <?php if(isset($_SESSION['user_logged_in'])): ?>
                        <li><a href="my-account.php">My Account</a></li>
                        <li><a href="hosting.php">Gazduire Jocuri</a></li>
                        <li><a href="contact.php">Tickets</a></li>
                        <li><a href="asistenta.php">Asistenta</a></li>
                    <?php else: ?>
                        <li><a href="clientarea.php">Clientarea</a></li>
                        <li><a href="hosting.php">Gazduire Jocuri</a></li>
                        <li><a href="asistenta.php">Asistenta</a></li>
                    <?php endif; ?>
                </ul>
            </nav>
        </div>
    </div>
</header>