CREATE EXTENSION IF NOT EXISTS pgcrypto;
CREATE TABLE IF NOT EXISTS stores (
 id BIGSERIAL PRIMARY KEY, name VARCHAR(160) NOT NULL, slug VARCHAR(180) NOT NULL UNIQUE,
 owner_name VARCHAR(160) NOT NULL, email VARCHAR(254) NOT NULL UNIQUE,
 password_hash TEXT NOT NULL, plan VARCHAR(30) NOT NULL DEFAULT 'trial',
 status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK(status IN ('active','suspended')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS customers (
 id BIGSERIAL PRIMARY KEY, store_id BIGINT NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
 name VARCHAR(160) NOT NULL, phone VARCHAR(40), email VARCHAR(254),
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), UNIQUE(store_id,phone)
);
CREATE INDEX IF NOT EXISTS customers_store_idx ON customers(store_id);
CREATE TABLE IF NOT EXISTS loyalty_cards (
 id BIGSERIAL PRIMARY KEY, store_id BIGINT NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
 customer_id BIGINT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
 code UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(), stamps INTEGER NOT NULL DEFAULT 0 CHECK(stamps>=0),
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), UNIQUE(store_id,customer_id)
);
CREATE TABLE IF NOT EXISTS rewards (
 id BIGSERIAL PRIMARY KEY, store_id BIGINT NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
 title VARCHAR(160) NOT NULL, description TEXT, stamps_required INTEGER NOT NULL CHECK(stamps_required>0),
 active BOOLEAN NOT NULL DEFAULT TRUE, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS stamp_events (
 id BIGSERIAL PRIMARY KEY, store_id BIGINT NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
 card_id BIGINT NOT NULL REFERENCES loyalty_cards(id) ON DELETE CASCADE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS redemptions (
 id BIGSERIAL PRIMARY KEY, store_id BIGINT NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
 customer_id BIGINT NOT NULL REFERENCES customers(id) ON DELETE CASCADE,
 reward_id BIGINT NOT NULL REFERENCES rewards(id), created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS stamp_events_store_date_idx ON stamp_events(store_id,created_at DESC);

CREATE TABLE IF NOT EXISTS super_admins (
 id BIGSERIAL PRIMARY KEY,
 email VARCHAR(254) NOT NULL UNIQUE,
 password_hash TEXT NOT NULL,
 active BOOLEAN NOT NULL DEFAULT TRUE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS store_settings (
 store_id BIGINT PRIMARY KEY REFERENCES stores(id) ON DELETE CASCADE,
 card_title VARCHAR(120) NOT NULL DEFAULT 'بطاقة الولاء',
 stamp_goal INTEGER NOT NULL DEFAULT 8 CHECK(stamp_goal BETWEEN 2 AND 30),
 reward_title VARCHAR(160) NOT NULL DEFAULT 'مكافأة مجانية',
 brand_color VARCHAR(7) NOT NULL DEFAULT '#087f70',
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);


-- Growth modules: branches, staff, campaigns, notification queue, billing and audit.
CREATE TABLE IF NOT EXISTS branches (
 id BIGSERIAL PRIMARY KEY, store_id BIGINT NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
 name VARCHAR(140) NOT NULL, address TEXT, active BOOLEAN NOT NULL DEFAULT TRUE,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), UNIQUE(store_id,name)
);
ALTER TABLE loyalty_cards ADD COLUMN IF NOT EXISTS branch_id BIGINT REFERENCES branches(id) ON DELETE SET NULL;
CREATE TABLE IF NOT EXISTS store_staff (
 id BIGSERIAL PRIMARY KEY, store_id BIGINT NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
 branch_id BIGINT REFERENCES branches(id) ON DELETE SET NULL,
 name VARCHAR(140) NOT NULL, email VARCHAR(254) NOT NULL, password_hash TEXT NOT NULL,
 role VARCHAR(20) NOT NULL DEFAULT 'cashier' CHECK(role IN ('manager','cashier','viewer')),
 active BOOLEAN NOT NULL DEFAULT TRUE, created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 UNIQUE(store_id,email)
);
CREATE TABLE IF NOT EXISTS campaigns (
 id BIGSERIAL PRIMARY KEY, store_id BIGINT NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
 title VARCHAR(160) NOT NULL, message TEXT NOT NULL, status VARCHAR(20) NOT NULL DEFAULT 'draft',
 audience VARCHAR(20) NOT NULL DEFAULT 'all', created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS notification_jobs (
 id BIGSERIAL PRIMARY KEY, store_id BIGINT NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
 campaign_id BIGINT REFERENCES campaigns(id) ON DELETE SET NULL,
 channel VARCHAR(20) NOT NULL DEFAULT 'in_app', recipient VARCHAR(254), message TEXT NOT NULL,
 status VARCHAR(20) NOT NULL DEFAULT 'queued', created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS subscriptions (
 id BIGSERIAL PRIMARY KEY, store_id BIGINT NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
 plan VARCHAR(30) NOT NULL DEFAULT 'trial', status VARCHAR(20) NOT NULL DEFAULT 'trial',
 amount NUMERIC(12,2) NOT NULL DEFAULT 0, currency VARCHAR(8) NOT NULL DEFAULT 'SAR',
 starts_at TIMESTAMPTZ NOT NULL DEFAULT NOW(), ends_at TIMESTAMPTZ,
 reference VARCHAR(160), created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE TABLE IF NOT EXISTS audit_events (
 id BIGSERIAL PRIMARY KEY, store_id BIGINT NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
 actor VARCHAR(254), action VARCHAR(80) NOT NULL, details JSONB NOT NULL DEFAULT '{}'::jsonb,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS campaigns_store_idx ON campaigns(store_id,created_at DESC);
CREATE INDEX IF NOT EXISTS notifications_store_idx ON notification_jobs(store_id,created_at DESC);
CREATE INDEX IF NOT EXISTS audit_store_idx ON audit_events(store_id,created_at DESC);


CREATE TABLE IF NOT EXISTS subscription_payments (
 id BIGSERIAL PRIMARY KEY,
 store_id BIGINT NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
 method_code VARCHAR(40) NOT NULL,
 method_name VARCHAR(100) NOT NULL,
 amount NUMERIC(12,2) NOT NULL CHECK(amount>0),
 currency VARCHAR(8) NOT NULL DEFAULT 'YER',
 transaction_reference VARCHAR(160) NOT NULL UNIQUE,
 payer_phone VARCHAR(40),
 plan VARCHAR(30) NOT NULL DEFAULT 'pro',
 status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
 admin_note TEXT,
 reviewed_at TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX IF NOT EXISTS subscription_payments_status_idx ON subscription_payments(status,created_at DESC);
