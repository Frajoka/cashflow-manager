TRUNCATE TABLE sale_items,sales, products, sessions, users RESTART IDENTITY CASCADE;

-- Market staff: one active administrator, one active cashier, and one former cashier.
INSERT INTO users (name, username, password_hash, role, active) VALUES
    ('Mariana Oliveira', 'mariana.admin', '$2b$10$QVb.58IfM7BC8bApKiFSvOBA0DPbguk/dfLt2cJ3j.n1uhsQG0jM.', 'ADMIN', TRUE),
    ('João Santos', 'joao.cashier', '$2b$10$QVb.58IfM7BC8bApKiFSvOBA0DPbguk/dfLt2cJ3j.n1uhsQG0jM.', 'OPERATOR', TRUE),
    ('Carlos Souza', 'carlos.former', '$2b$10$QVb.58IfM7BC8bApKiFSvOBA0DPbguk/dfLt2cJ3j.n1uhsQG0jM.', 'OPERATOR', FALSE);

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

