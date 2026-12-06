-- Run once as a MySQL admin user (MySQL 8.0.16+). Change the password first.
CREATE DATABASE IF NOT EXISTS expense_db;
CREATE USER IF NOT EXISTS 'expense_app'@'localhost' IDENTIFIED BY 'ChangeMe_123!';
GRANT SELECT, INSERT, UPDATE, DELETE ON expense_db.* TO 'expense_app'@'localhost';
USE expense_db;

CREATE TABLE IF NOT EXISTS users (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    full_name  VARCHAR(100) NOT NULL,
    email      VARCHAR(150) NOT NULL UNIQUE,
    password   VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS categories (
    id         BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id    BIGINT NULL,
    name       VARCHAR(50) NOT NULL,
    type       VARCHAR(10) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    CHECK (type IN ('INCOME', 'EXPENSE')),
    UNIQUE KEY uq_category ((IFNULL(user_id, 0)), type, name)
);

CREATE TABLE IF NOT EXISTS transactions (
    id               BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id          BIGINT NOT NULL,
    category_id      BIGINT NOT NULL,
    amount           DECIMAL(12,2) NOT NULL,
    transaction_type VARCHAR(10) NOT NULL,
    description      VARCHAR(255),
    transaction_date DATE NOT NULL,
    created_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (category_id) REFERENCES categories(id),
    CHECK (amount > 0),
    CHECK (transaction_type IN ('INCOME', 'EXPENSE')),
    INDEX idx_user_date (user_id, transaction_date)
);

CREATE TABLE IF NOT EXISTS budgets (
    id           BIGINT AUTO_INCREMENT PRIMARY KEY,
    user_id      BIGINT NOT NULL,
    category_id  BIGINT NULL,
    amount       DECIMAL(12,2) NOT NULL,
    budget_month DATE NOT NULL,
    created_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at   TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (category_id) REFERENCES categories(id),
    CHECK (amount > 0),
    CHECK (DAYOFMONTH(budget_month) = 1),
    UNIQUE KEY uq_budget (user_id, (IFNULL(category_id, 0)), budget_month)
);

INSERT IGNORE INTO categories (name, type) VALUES
('Salary','INCOME'), ('Freelancing','INCOME'), ('Business','INCOME'),
('Investment','INCOME'), ('Others','INCOME'),
('Food','EXPENSE'), ('Travel','EXPENSE'), ('Shopping','EXPENSE'), ('Rent','EXPENSE'),
('Bills','EXPENSE'), ('Healthcare','EXPENSE'), ('Education','EXPENSE'),
('Entertainment','EXPENSE');
