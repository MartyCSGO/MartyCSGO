-- Creează baza de date
CREATE DATABASE IF NOT EXISTS gamehost_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE gamehost_db;

-- Tabela utilizatori
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) NOT NULL UNIQUE,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    is_admin TINYINT(1) DEFAULT 0,
    wallet_balance DECIMAL(10,2) DEFAULT 0.00,
    referral_code VARCHAR(20) UNIQUE,
    referred_by INT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_referral (referral_code)
);

-- Tabela planuri hosting
CREATE TABLE hosting_plans (
    id INT AUTO_INCREMENT PRIMARY KEY,
    game_type VARCHAR(20) NOT NULL,
    name VARCHAR(50) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    features TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabela comenzi
CREATE TABLE orders (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    plan_id INT NOT NULL,
    plan_name VARCHAR(100) NOT NULL,
    game_type VARCHAR(20) NOT NULL,
    original_price DECIMAL(10,2) NOT NULL,
    discount_applied DECIMAL(5,2) DEFAULT 0,
    final_price DECIMAL(10,2) NOT NULL,
    coupon_code VARCHAR(50) NULL,
    payment_method VARCHAR(20) DEFAULT 'paypal',
    payment_status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user (user_id),
    INDEX idx_status (payment_status)
);

-- Tabela servere
CREATE TABLE servers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    order_id INT NOT NULL,
    game_type VARCHAR(20) NOT NULL,
    plan_name VARCHAR(100) NOT NULL,
    server_ip VARCHAR(45) DEFAULT '192.168.1.100',
    server_port INT DEFAULT 27015,
    ftp_host VARCHAR(100) DEFAULT 'ftp.gamehost.ro',
    ftp_username VARCHAR(50) NOT NULL,
    ftp_password VARCHAR(50) NOT NULL,
    status VARCHAR(20) DEFAULT 'running',
    expires_at DATETIME NOT NULL,
    auto_renew TINYINT(1) DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user (user_id)
);

-- Tabela cupoane
CREATE TABLE coupons (
    id INT AUTO_INCREMENT PRIMARY KEY,
    code VARCHAR(50) NOT NULL UNIQUE,
    discount_percent INT NOT NULL,
    expiry_date DATETIME NOT NULL,
    active TINYINT(1) DEFAULT 1,
    max_uses INT DEFAULT 100,
    current_uses INT DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_code (code)
);

-- Tabela tickete
CREATE TABLE tickets (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    subject VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'open',
    priority VARCHAR(20) DEFAULT 'normal',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user (user_id),
    INDEX idx_status (status)
);

-- Tabela răspunsuri tickete
CREATE TABLE ticket_responses (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ticket_id INT NOT NULL,
    user_id INT NOT NULL,
    message TEXT NOT NULL,
    is_admin TINYINT(1) DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_ticket (ticket_id)
);

-- Tabela tranzacții wallet
CREATE TABLE wallet_transactions (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    type VARCHAR(20) NOT NULL,
    description VARCHAR(200) NOT NULL,
    balance_after DECIMAL(10,2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user (user_id)
);

-- Tabela câștiguri afiliere
CREATE TABLE affiliate_earnings (
    id INT AUTO_INCREMENT PRIMARY KEY,
    referrer_id INT NOT NULL,
    referee_id INT NOT NULL,
    order_id INT NOT NULL,
    commission DECIMAL(10,2) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (referrer_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (referee_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_referrer (referrer_id)
);

-- Tabela notificări
CREATE TABLE notifications (
    id INT AUTO_INCREMENT PRIMARY KEY,
    user_id INT NOT NULL,
    title VARCHAR(200) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(20) DEFAULT 'info',
    is_read TINYINT(1) DEFAULT 0,
    link VARCHAR(200) NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_user (user_id)
);

-- Inserează date inițiale

-- Admin implicit (parola: admin123)
INSERT INTO users (username, email, password, is_admin, referral_code) VALUES 
('admin', 'admin@gamehost.ro', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 1, 'ADMIN2024');

-- Planuri hosting
INSERT INTO hosting_plans (game_type, name, price, features) VALUES
('CS1.6', 'Starter', 9.99, '10 sloturi,SSD Storage,DDoS Protection,24/7 Support'),
('CS1.6', 'Professional', 19.99, '20 sloturi,SSD Storage,DDoS Protection,24/7 Support,Custom Plugins'),
('CS1.6', 'Premium', 29.99, '32 sloturi,NVMe Storage,DDoS Protection,Priority Support,Custom Plugins,Fast Delivery'),
('CS2', 'Starter', 14.99, '10 sloturi,SSD Storage,DDoS Protection,24/7 Support'),
('CS2', 'Professional', 24.99, '20 sloturi,SSD Storage,DDoS Protection,24/7 Support,Custom Maps'),
('CS2', 'Premium', 39.99, '32 sloturi,NVMe Storage,DDoS Protection,Priority Support,Custom Maps,Fast Delivery'),
('FIVEM', 'Starter', 19.99, '32 sloturi,SSD Storage,DDoS Protection,24/7 Support'),
('FIVEM', 'Professional', 34.99, '64 sloturi,SSD Storage,DDoS Protection,24/7 Support,Custom Scripts'),
('FIVEM', 'Premium', 49.99, '128 sloturi,NVMe Storage,DDoS Protection,Priority Support,Custom Scripts,Fast Delivery');

-- Cupoane
INSERT INTO coupons (code, discount_percent, expiry_date, max_uses) VALUES
('WELCOME20', 20, DATE_ADD(NOW(), INTERVAL 30 DAY), 100),
('GAMING50', 50, DATE_ADD(NOW(), INTERVAL 7 DAY), 50);