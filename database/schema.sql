-- ============================================================
--  SMS – Store Management System
--  DAB Enterprise LTD, Kigali City, Rwanda
-- ============================================================

CREATE DATABASE IF NOT EXISTS SMS CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE SMS;

-- ──────────────────────────────────────────────
-- Users table
-- ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS Users (
  UserID       INT          NOT NULL AUTO_INCREMENT,
  User_Name    VARCHAR(100) NOT NULL UNIQUE,
  Password     VARCHAR(255) NOT NULL,
  Role         ENUM('admin','staff') NOT NULL DEFAULT 'staff',
  CreatedAt    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (UserID)
);

-- ──────────────────────────────────────────────
-- StockIn table  (items received / purchased)
-- ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS StockIn (
  StockInID        INT          NOT NULL AUTO_INCREMENT,
  ItemName         VARCHAR(150) NOT NULL,
  Description      TEXT,
  QuantityIn       INT          NOT NULL CHECK (QuantityIn > 0),
  TotalQuantityIn  INT          NOT NULL DEFAULT 0,   -- running total per item
  SupplierName     VARCHAR(150) NOT NULL,
  StockInDate      DATE         NOT NULL,
  UserID           INT          NOT NULL,             -- FK → Users
  CreatedAt        DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (StockInID),
  CONSTRAINT fk_stockin_user  FOREIGN KEY (UserID) REFERENCES Users (UserID) ON DELETE RESTRICT
);

-- ──────────────────────────────────────────────
-- StockOut table  (items issued / sold)
-- ──────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS StockOut (
  StockOutID        INT  NOT NULL AUTO_INCREMENT,
  StockInID         INT  NOT NULL,                    -- FK → StockIn (which item)
  QuantityOut       INT  NOT NULL CHECK (QuantityOut > 0),
  TotalQuantityOut  INT  NOT NULL DEFAULT 0,          -- running total per item
  StockOutDate      DATE NOT NULL,
  UserID            INT  NOT NULL,                    -- FK → Users
  CreatedAt         DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (StockOutID),
  CONSTRAINT fk_stockout_item FOREIGN KEY (StockInID) REFERENCES StockIn (StockInID) ON DELETE RESTRICT,
  CONSTRAINT fk_stockout_user FOREIGN KEY (UserID)   REFERENCES Users    (UserID)   ON DELETE RESTRICT
);

-- ──────────────────────────────────────────────
-- Daily Stock Status VIEW
-- (Total In, Total Out, Remaining per item)
-- ──────────────────────────────────────────────
CREATE OR REPLACE VIEW vw_DailyStockStatus AS
SELECT
  si.ItemName,
  si.Description,
  SUM(si.QuantityIn)                            AS TotalReceived,
  COALESCE(SUM(so.QuantityOut), 0)              AS TotalIssued,
  SUM(si.QuantityIn) - COALESCE(SUM(so.QuantityOut), 0) AS RemainingQty
FROM StockIn si
LEFT JOIN StockOut so ON so.StockInID = si.StockInID
GROUP BY si.ItemName, si.Description;

-- ──────────────────────────────────────────────
-- Seed data – default admin user
-- Password: admin123  (bcrypt hash)
-- ──────────────────────────────────────────────
INSERT IGNORE INTO Users (User_Name, Password, Role)
VALUES ('admin', '$2b$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin');

-- ──────────────────────────────────────────────
-- Seed – sample stock items
-- ──────────────────────────────────────────────
INSERT IGNORE INTO StockIn (ItemName, Description, QuantityIn, TotalQuantityIn, SupplierName, StockInDate, UserID)
VALUES
  ('Steel Bars',     '12mm deformed steel bars',       200, 200, 'Rwanda Steel Ltd',    CURDATE(), 1),
  ('Wheelbarrows',   'Heavy-duty construction barrows', 30,   30, 'Kigali Tools Co.',    CURDATE(), 1),
  ('Ceramic Tiles',  '60x60cm floor tiles',            500, 500, 'TilePro Rwanda',       CURDATE(), 1),
  ('Cement',         'OPC 42.5R 50kg bags',            300, 300, 'CIMERWA',              CURDATE(), 1),
  ('Painting Brush', 'Assorted sizes',                 150, 150, 'Paint House Ltd',      CURDATE(), 1),
  ('Color Paint',    '20L buckets, assorted colors',    80,  80, 'Crown Paints Rwanda',  CURDATE(), 1),
  ('Masonry Nails',  '4" round wire nails (1kg packs)', 400, 400,'Hardware Plus',        CURDATE(), 1),
  ('Iron Sheets',    '28 gauge corrugated iron sheets', 100, 100,'Steel Africa Ltd',     CURDATE(), 1);
