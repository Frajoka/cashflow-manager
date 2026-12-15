TRUNCATE TABLE transactions, products, sessions, users RESTART IDENTITY CASCADE;

-- Market staff: one active administrator, one active cashier, and one former cashier.
INSERT INTO users (name, username, password_hash, role, active) VALUES
    ('Mariana Oliveira', 'mariana.admin', '$2b$12$4YvQz6xQvQm9n0lHfKp3Ue3JjWn1a6yV8zT5cR2uB7sD0eL9gA1iK', 'ADMIN', TRUE),
    ('João Santos', 'joao.cashier', '$2b$12$8nKp2vRm5xQd1aHs7fLcUe4tYz0wB3jG6mN9qP2sV5cX8kL1dF4eO', 'OPERATOR', TRUE),
    ('Carlos Souza', 'carlos.former', '$2b$12$3pTn6wXr9vQa2cMd5hJfGe8kL1sB4yU7zN0mP3qR6tV9xC2aD5fGH', 'OPERATOR', FALSE);

-- Ten everyday grocery products with unique, fictitious EAN-13 barcodes.
INSERT INTO products (name, barcode, price, stock) VALUES
    ('Long-grain rice 5 kg', '2000000000015', 27.90, 24),
    ('Carioca beans 1 kg', '2000000000022', 8.50, 36),
    ('Whole milk UHT 1 L', '2000000000039', 5.49, 48),
    ('Sliced bread 500 g', '2000000000046', 7.99, 18),
    ('Soybean oil 900 ml', '2000000000053', 6.79, 30),
    ('Ground coffee 500 g', '2000000000060', 18.90, 15),
    ('Refined sugar 1 kg', '2000000000077', 4.99, 42),
    ('Spaghetti 500 g', '2000000000084', 4.50, 27),
    ('Eggs, dozen', '2000000000091', 16.90, 20),
    ('Bananas, per kg', '2000000000107', 6.99, 25);

-- One closed register session and one currently open session.
INSERT INTO sessions (user_id, opened_at, closed_at, closing_balance, is_closed) VALUES
    (1, '2026-12-13 08:00:00', '2026-12-13 18:00:00', 106.66, TRUE),
    (2, '2026-12-14 08:00:00', NULL, NULL, FALSE);

-- Sales from the closed session; cash payments total the recorded closing balance.
INSERT INTO transactions (session_id, payment_method, product_id, quantity, total_price) VALUES
    (1, 'CASH', 3, 2, 10.98),
    (1, 'CASH', 4, 1, 7.99),
    (1, 'CASH', 1, 1, 27.90),
    (1, 'CASH', 2, 2, 17.00),
    (1, 'CASH', 6, 1, 18.90),
    (1, 'CASH', 9, 1, 16.90),
    (1, 'CASH', 10, 1, 6.99);

-- Sales from the open session using the available payment methods.
INSERT INTO transactions (session_id, payment_method, product_id, quantity, total_price) VALUES
    (2, 'PIX', 1, 1, 27.90),
    (2, 'CREDIT_CARD', 5, 2, 13.58),
    (2, 'DEBIT_CARD', 6, 1, 18.90),
    (2, 'CASH', 7, 3, 14.97),
    (2, 'PIX', 8, 2, 9.00),
    (2, 'PIX', 9, 2, 33.80),
    (2, 'CREDIT_CARD', 10, 3, 20.97);