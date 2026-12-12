-- Northstar Banking Management System
-- MySQL 8+ schema for the academic project.
-- This SQL file is provided as a database design/reference.
-- The static HTML/CSS/JavaScript demo does NOT connect to this database.
-- To connect a live website to MySQL, a backend/API layer is required.

CREATE DATABASE IF NOT EXISTS banking_management
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE banking_management;

CREATE TABLE IF NOT EXISTS customers (
  customer_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(100) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  account_number CHAR(12) NOT NULL UNIQUE,
  account_type ENUM('Savings','Current') NOT NULL DEFAULT 'Savings',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS accounts (
  account_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  customer_id BIGINT UNSIGNED NOT NULL,
  balance DECIMAL(14,2) NOT NULL DEFAULT 0.00,
  account_status ENUM('Active','Blocked','Closed') NOT NULL DEFAULT 'Active',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_accounts_customer FOREIGN KEY (customer_id)
    REFERENCES customers(customer_id),
  CONSTRAINT chk_account_balance CHECK (balance >= 0),
  UNIQUE KEY uq_customer_account (customer_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS transactions (
  transaction_id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  reference_code VARCHAR(40) NOT NULL UNIQUE,
  account_id BIGINT UNSIGNED NOT NULL,
  transaction_type ENUM('DEPOSIT','WITHDRAWAL','TRANSFER_IN','TRANSFER_OUT') NOT NULL,
  amount DECIMAL(14,2) NOT NULL,
  description VARCHAR(180),
  related_account_number CHAR(12),
  transaction_status ENUM('PENDING','COMPLETED','FAILED') NOT NULL DEFAULT 'COMPLETED',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_transactions_account FOREIGN KEY (account_id)
    REFERENCES accounts(account_id),
  CONSTRAINT chk_transaction_amount CHECK (amount > 0),
  INDEX idx_transactions_account_date (account_id, created_at)
) ENGINE=InnoDB;

-- Example reports / SQL practice:
-- 1. List customers and their account balances:
-- SELECT c.full_name, c.email, c.account_number, a.balance
-- FROM customers c JOIN accounts a ON a.customer_id = c.customer_id;

-- 2. Total deposits per account:
-- SELECT account_id, SUM(amount) AS total_deposits
-- FROM transactions WHERE transaction_type = 'DEPOSIT'
-- GROUP BY account_id;

-- 3. Latest transactions:
-- SELECT * FROM transactions ORDER BY created_at DESC LIMIT 10;

-- 4. Accounts with balance above a threshold:
-- SELECT * FROM accounts WHERE balance > 10000 ORDER BY balance DESC;
