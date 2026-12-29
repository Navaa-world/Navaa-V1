CREATE TABLE IF NOT EXISTS referral_events (
  event_key TEXT PRIMARY KEY,
  event_type TEXT NOT NULL CHECK(event_type IN ('stake','withdrawal')),
  block_number INTEGER NOT NULL,
  log_index INTEGER NOT NULL,
  tx_hash TEXT NOT NULL,
  user_address TEXT NOT NULL,
  referrer_address TEXT NOT NULL,
  amount_raw TEXT NOT NULL,
  reward_raw TEXT NOT NULL,
  fee_raw TEXT NOT NULL,
  net_raw TEXT NOT NULL,
  block_timestamp INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_referrer_events ON referral_events(referrer_address,event_type,block_number);
CREATE INDEX IF NOT EXISTS idx_user_withdrawals ON referral_events(user_address,event_type,block_number);
CREATE TABLE IF NOT EXISTS indexer_state (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
