-- ================================
-- Schema for data_bank_test
-- ================================

SET FOREIGN_KEY_CHECKS = 0;

-- USERS
CREATE TABLE IF NOT EXISTS users (
  id INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL,
  email VARCHAR(100) NOT NULL,
  password VARCHAR(200) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ACCOUNTS
CREATE TABLE IF NOT EXISTS accounts (
  account_id INT NOT NULL AUTO_INCREMENT,
  user_id INT NOT NULL,
  balance DECIMAL(12,2) DEFAULT '0.00',
  PRIMARY KEY (account_id),
  KEY user_id (user_id),
  CONSTRAINT accounts_ibfk_1
    FOREIGN KEY (user_id)
    REFERENCES users(id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- CATEGORIES
CREATE TABLE IF NOT EXISTS categories (
  id INT NOT NULL AUTO_INCREMENT,
  name VARCHAR(50) NOT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- CARDS
CREATE TABLE IF NOT EXISTS cards (
  id INT NOT NULL AUTO_INCREMENT,
  user_id INT NOT NULL,
  account_id INT NOT NULL,
  card_number VARCHAR(16) NOT NULL,
  card_type ENUM('visa','mastercard') NOT NULL,
  expiry_date DATE NOT NULL,
  cvv VARCHAR(4) NOT NULL,
  status ENUM('active','frozen','deactive') DEFAULT 'active',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  pin_hash VARCHAR(255) DEFAULT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY card_number (card_number),
  KEY user_id (user_id),
  KEY acc_id (account_id),
  CONSTRAINT cards_ibfk_1
    FOREIGN KEY (user_id)
    REFERENCES users(id)
    ON DELETE CASCADE,
  CONSTRAINT cards_ibfk_2
    FOREIGN KEY (account_id)
    REFERENCES accounts(account_id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- TRANSACTIONS
CREATE TABLE IF NOT EXISTS transactions (
  id INT NOT NULL AUTO_INCREMENT,
  from_account INT DEFAULT NULL,
  to_account INT DEFAULT NULL,
  amount DECIMAL(12,2) NOT NULL,
  _description VARCHAR(255) DEFAULT NULL,
  type ENUM('deposit','withdrawal','transfer') NOT NULL,
  status ENUM('processing','success') DEFAULT 'success',
  category_id INT DEFAULT NULL,
  card_id INT DEFAULT NULL,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY from_account (from_account),
  KEY to_account (to_account),
  KEY category_id (category_id),
  KEY card_id (card_id),
  CONSTRAINT transactions_ibfk_1
    FOREIGN KEY (from_account)
    REFERENCES accounts(account_id)
    ON DELETE SET NULL,
  CONSTRAINT transactions_ibfk_2
    FOREIGN KEY (to_account)
    REFERENCES accounts(account_id)
    ON DELETE SET NULL,
  CONSTRAINT transactions_ibfk_3
    FOREIGN KEY (category_id)
    REFERENCES categories(id)
    ON DELETE SET NULL,
  CONSTRAINT transactions_ibfk_4
    FOREIGN KEY (card_id)
    REFERENCES cards(id)
    ON DELETE SET NULL,
  CONSTRAINT transactions_chk_1 CHECK (amount > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- SCHEDULED TRANSFERS
CREATE TABLE IF NOT EXISTS scheduled_transfers (
  id INT NOT NULL AUTO_INCREMENT,
  from_account INT NOT NULL,
  to_account INT NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  schedule_date TIMESTAMP NOT NULL,
  status ENUM('pending','completed','failed') DEFAULT 'pending',
  recurrence VARCHAR(20) DEFAULT 'none',
  PRIMARY KEY (id),
  KEY from_account (from_account),
  KEY to_account (to_account),
  CONSTRAINT scheduled_transfers_ibfk_1
    FOREIGN KEY (from_account)
    REFERENCES accounts(account_id)
    ON DELETE CASCADE,
  CONSTRAINT scheduled_transfers_ibfk_2
    FOREIGN KEY (to_account)
    REFERENCES accounts(account_id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

SET FOREIGN_KEY_CHECKS = 1;
