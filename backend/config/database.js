const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const dbDir = path.join(__dirname, '..', '..', 'database');
const dbPath = path.join(dbDir, 'debt_system.db');

// 确保数据库目录存在
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
}

const db = new Database(dbPath);

// 启用外键约束
db.pragma('foreign_keys = ON');

// 初始化数据库表
function initDatabase() {
  // 用户表
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      user_id INTEGER PRIMARY KEY AUTOINCREMENT,
      phone_number VARCHAR(20) UNIQUE,
      wechat_openid VARCHAR(100) UNIQUE,
      alipay_user_id VARCHAR(100) UNIQUE,
      real_name VARCHAR(50) NOT NULL,
      id_card VARCHAR(18) NOT NULL,
      password_hash VARCHAR(255),
      registration_time DATETIME DEFAULT CURRENT_TIMESTAMP,
      is_verified INTEGER DEFAULT 0,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 银行债务表
  db.exec(`
    CREATE TABLE IF NOT EXISTS bank_debts (
      debt_id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      bank_name VARCHAR(100) NOT NULL,
      principal_amount DECIMAL(15,2) NOT NULL,
      interest_amount DECIMAL(15,2) DEFAULT 0,
      overdue_date DATE NOT NULL,
      application_location VARCHAR(200),
      created_time DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_time DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(user_id)
    )
  `);

  // 贷款公司债务表
  db.exec(`
    CREATE TABLE IF NOT EXISTS loan_company_debts (
      debt_id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      company_name VARCHAR(100) NOT NULL,
      principal_amount DECIMAL(15,2) NOT NULL,
      interest_amount DECIMAL(15,2) DEFAULT 0,
      overdue_date DATE NOT NULL,
      application_address VARCHAR(200),
      created_time DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_time DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(user_id)
    )
  `);

  // 统计数据表
  db.exec(`
    CREATE TABLE IF NOT EXISTS statistics (
      stat_id INTEGER PRIMARY KEY AUTOINCREMENT,
      total_users INTEGER DEFAULT 0,
      total_debt_amount DECIMAL(15,2) DEFAULT 0,
      total_principal_amount DECIMAL(15,2) DEFAULT 0,
      stat_date DATE DEFAULT CURRENT_DATE,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // 创建索引以提高查询性能
  db.exec(`
    CREATE INDEX IF NOT EXISTS idx_users_id_card ON users(id_card);
    CREATE INDEX IF NOT EXISTS idx_users_phone ON users(phone_number);
    CREATE INDEX IF NOT EXISTS idx_bank_debts_user ON bank_debts(user_id);
    CREATE INDEX IF NOT EXISTS idx_bank_debts_overdue ON bank_debts(overdue_date);
    CREATE INDEX IF NOT EXISTS idx_loan_debts_user ON loan_company_debts(user_id);
    CREATE INDEX IF NOT EXISTS idx_loan_debts_overdue ON loan_company_debts(overdue_date);
    CREATE INDEX IF NOT EXISTS idx_statistics_date ON statistics(stat_date);
  `);

  console.log('✅ 数据库初始化完成');
}

module.exports = { db, initDatabase };
