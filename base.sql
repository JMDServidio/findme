-- ============================================
-- VENDELOCAL - BASE DE DATOS COMPLETA
-- ============================================

-- USUARIOS
CREATE TABLE users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255),
    profile_photo VARCHAR(255),
    oauth_provider VARCHAR(50), -- 'google', 'facebook', null
    oauth_id VARCHAR(255),
    phone VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_email (email),
    INDEX idx_oauth (oauth_provider, oauth_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- TIENDAS
CREATE TABLE stores (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    profile_photo VARCHAR(255),
    category VARCHAR(100), -- 'comida', 'artesanias', 'ropa', 'servicios', 'otros'
    lat DECIMAL(10, 8),
    lng DECIMAL(11, 8),
    is_online BOOLEAN DEFAULT false,
    mode VARCHAR(20) DEFAULT 'offline', -- 'vendedor', 'usuario', 'offline'
    setup_completed BOOLEAN DEFAULT false, -- true cuando completa los 4 pasos
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    INDEX idx_location (lat, lng),
    INDEX idx_online (is_online, mode),
    INDEX idx_category (category),
    INDEX idx_updated (updated_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- PRODUCTOS
CREATE TABLE products (
    id INT PRIMARY KEY AUTO_INCREMENT,
    store_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2),
    photo VARCHAR(255),
    video VARCHAR(255), -- max 5seg
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE,
    INDEX idx_store (store_id),
    INDEX idx_active (is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- OFERTAS DESTACADAS (max 3 por tienda - las que ve el consumidor)
CREATE TABLE featured_offers (
    id INT PRIMARY KEY AUTO_INCREMENT,
    store_id INT NOT NULL,
    product_id INT NOT NULL,
    display_order INT NOT NULL, -- 1, 2, 3
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    UNIQUE KEY unique_store_order (store_id, display_order),
    INDEX idx_store (store_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- MENSAJES/ALERTAS (para simular notificaciones via polling)
CREATE TABLE messages (
    id INT PRIMARY KEY AUTO_INCREMENT,
    from_user_id INT NOT NULL,
    to_user_id INT NOT NULL,
    store_id INT,
    message TEXT NOT NULL,
    type VARCHAR(50) DEFAULT 'alert', -- 'alert', 'message', 'proximity'
    is_read BOOLEAN DEFAULT false,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (from_user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (to_user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE SET NULL,
    INDEX idx_unread (to_user_id, is_read, created_at),
    INDEX idx_recipient (to_user_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- HISTORIAL DE UBICACIONES (para analytics y debugging)
CREATE TABLE location_history (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    store_id INT,
    lat DECIMAL(10, 8) NOT NULL,
    lng DECIMAL(11, 8) NOT NULL,
    mode VARCHAR(20), -- 'vendedor', 'usuario'
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (store_id) REFERENCES stores(id) ON DELETE SET NULL,
    INDEX idx_user_date (user_id, created_at),
    INDEX idx_store_date (store_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- TOKENS DE SESIÓN (opcional, para autenticación)
CREATE TABLE personal_access_tokens (
    id INT PRIMARY KEY AUTO_INCREMENT,
    tokenable_type VARCHAR(255) NOT NULL,
    tokenable_id INT NOT NULL,
    name VARCHAR(255) NOT NULL,
    token VARCHAR(64) UNIQUE NOT NULL,
    abilities TEXT,
    last_used_at TIMESTAMP NULL,
    expires_at TIMESTAMP NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_tokenable (tokenable_type, tokenable_id),
    INDEX idx_token (token)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- DATOS DE EJEMPLO (opcional para testing)
-- ============================================

-- Usuario de prueba
INSERT INTO users (name, email, password, profile_photo) VALUES
('Juan Pérez', 'juan@test.com', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'https://via.placeholder.com/150');

-- Tienda de ejemplo
INSERT INTO stores (user_id, name, description, category, lat, lng, is_online, mode, setup_completed) VALUES
(1, 'Empanadas Don Juan', 'Las mejores empanadas caseras de la zona', 'comida', -31.4201, -64.1888, true, 'vendedor', true);

-- Productos de ejemplo
INSERT INTO products (store_id, name, description, price, photo) VALUES
(1, 'Empanadas de carne', 'Jugosas empanadas de carne cortada a cuchillo', 150.00, 'https://via.placeholder.com/300'),
(1, 'Empanadas de pollo', 'Con pollo y verduras', 140.00, 'https://via.placeholder.com/300'),
(1, 'Empanadas de jamón y queso', 'Clásicas y deliciosas', 130.00, 'https://via.placeholder.com/300');

-- Ofertas destacadas
INSERT INTO featured_offers (store_id, product_id, display_order) VALUES
(1, 1, 1),
(1, 2, 2),
(1, 3, 3);