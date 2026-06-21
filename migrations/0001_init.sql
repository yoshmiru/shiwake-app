-- migrations/0001_init.sql

-- 勘定科目マスタ
CREATE TABLE accounts (
  id      INTEGER PRIMARY KEY AUTOINCREMENT,
  code    TEXT NOT NULL UNIQUE,  -- 例: '1110'
  name    TEXT NOT NULL,          -- 例: '現金'
  type    TEXT NOT NULL           -- 'asset' | 'liability' | 'equity' | 'revenue' | 'expense'
);

-- 仕訳ヘッダ（1伝票 = 1行）
CREATE TABLE journal_entries (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  date        TEXT NOT NULL,  -- 'YYYY-MM-DD'
  description TEXT NOT NULL,
  created_at  TEXT NOT NULL DEFAULT (datetime('now'))
);

-- 仕訳明細（借方・貸方の各行）
CREATE TABLE journal_lines (
  id               INTEGER PRIMARY KEY AUTOINCREMENT,
  journal_entry_id INTEGER NOT NULL REFERENCES journal_entries(id),
  side             TEXT NOT NULL,  -- 'debit' | 'credit'
  account_id       INTEGER NOT NULL REFERENCES accounts(id),
  amount           INTEGER NOT NULL  -- 円単位（小数なし）
);

-- 初期勘定科目
INSERT INTO accounts (code, name, type) VALUES
  ('1110', '現金',         'asset'),
  ('1130', '普通預金',     'asset'),
  ('1150', '売掛金',       'asset'),
  ('2110', '買掛金',       'liability'),
  ('3110', '資本金',       'equity'),
  ('4110', '売上高',       'revenue'),
  ('5110', '仕入高',       'expense'),
  ('5120', '給料手当',     'expense'),
  ('5130', '旅費交通費',   'expense'),
  ('5140', '通信費',       'expense');
