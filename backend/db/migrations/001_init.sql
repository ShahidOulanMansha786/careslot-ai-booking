CREATE EXTENSION IF NOT EXISTS citext;
CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE OR REPLACE FUNCTION set_updated_at() RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Tenants

CREATE TABLE businesses (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name        text NOT NULL CHECK (length(name) BETWEEN 1 AND 200),
  slug        text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]{2,60}$'),
  timezone    text NOT NULL DEFAULT 'UTC',
  currency    char(3) NOT NULL DEFAULT 'PKR' CHECK (currency ~ '^[A-Z]{3}$'),
  created_at  timestamptz NOT NULL DEFAULT now(),
  updated_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE users (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id    uuid NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  email          citext NOT NULL CHECK (length(email) <= 254),
  password_hash  text NOT NULL,
  full_name      text NOT NULL CHECK (length(full_name) BETWEEN 1 AND 120),
  phone          text CHECK (length(phone) <= 30),
  role           text NOT NULL DEFAULT 'patient' CHECK (role IN ('patient', 'staff', 'admin')),
  created_at     timestamptz NOT NULL DEFAULT now(),
  updated_at     timestamptz NOT NULL DEFAULT now(),
  UNIQUE (business_id, email),
  -- Target for composite foreign keys, so child rows can't point to another tenant's user
  UNIQUE (business_id, id)
);

-- Catalog

CREATE TABLE services (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id   uuid NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  name          text NOT NULL CHECK (length(name) BETWEEN 1 AND 120),
  description   text CHECK (length(description) <= 500),
  duration_min  integer NOT NULL CHECK (duration_min BETWEEN 5 AND 480),
  price_cents   integer NOT NULL DEFAULT 0 CHECK (price_cents >= 0),
  is_active     boolean NOT NULL DEFAULT true,
  created_at    timestamptz NOT NULL DEFAULT now(),
  updated_at    timestamptz NOT NULL DEFAULT now(),
  UNIQUE (business_id, id)
);

CREATE UNIQUE INDEX services_business_name_key ON services (business_id, lower(name));

-- One opening range per weekday (0 = Sunday). Times are in the business time zone.
CREATE TABLE business_hours (
  business_id  uuid NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  weekday      smallint NOT NULL CHECK (weekday BETWEEN 0 AND 6),
  opens_at     time NOT NULL,
  closes_at    time NOT NULL,
  PRIMARY KEY (business_id, weekday),
  CHECK (opens_at < closes_at)
);

-- Chat

CREATE TABLE chat_sessions (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id      uuid NOT NULL,
  user_id          uuid NOT NULL,
  title            text CHECK (length(title) <= 120),
  status           text NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'closed')),
  booking_draft    jsonb NOT NULL DEFAULT '{}'::jsonb,
  last_message_at  timestamptz NOT NULL DEFAULT now(),
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY (business_id, user_id) REFERENCES users (business_id, id) ON DELETE CASCADE,
  UNIQUE (business_id, id)
);

CREATE INDEX chat_sessions_user_recent_idx ON chat_sessions (user_id, last_message_at DESC);

CREATE TABLE chat_messages (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id  uuid NOT NULL REFERENCES chat_sessions(id) ON DELETE CASCADE,
  role        text NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
  content     text NOT NULL CHECK (length(content) BETWEEN 1 AND 4000),
  metadata    jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX chat_messages_session_time_idx ON chat_messages (session_id, created_at);

-- Appointments

CREATE TABLE appointments (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id      uuid NOT NULL,
  user_id          uuid NOT NULL,
  service_id       uuid NOT NULL,
  chat_session_id  uuid,
  starts_at        timestamptz NOT NULL,
  ends_at          timestamptz NOT NULL,
  status           text NOT NULL DEFAULT 'confirmed'
                   CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed')),
  source           text NOT NULL CHECK (source IN ('chat', 'form')),
  notes            text CHECK (length(notes) <= 500),
  cancelled_at     timestamptz,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT appointments_time_order CHECK (ends_at > starts_at),
  CONSTRAINT appointments_cancelled_at_matches CHECK ((status = 'cancelled') = (cancelled_at IS NOT NULL)),
  FOREIGN KEY (business_id, user_id) REFERENCES users (business_id, id) ON DELETE CASCADE,
  FOREIGN KEY (business_id, service_id) REFERENCES services (business_id, id),
  FOREIGN KEY (business_id, chat_session_id) REFERENCES chat_sessions (business_id, id)
    ON DELETE SET NULL (chat_session_id),
  -- No two active bookings may overlap in the same business, even under concurrent requests
  CONSTRAINT appointments_no_overlap EXCLUDE USING gist (
    business_id WITH =,
    tstzrange(starts_at, ends_at, '[)') WITH &&
  ) WHERE (status IN ('pending', 'confirmed'))
);

CREATE INDEX appointments_user_time_idx ON appointments (user_id, starts_at DESC);
CREATE INDEX appointments_active_time_idx ON appointments (business_id, starts_at)
  WHERE status IN ('pending', 'confirmed');

-- AI audit log (append-only)

CREATE TABLE ai_interactions (
  id                 uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  business_id        uuid NOT NULL REFERENCES businesses(id) ON DELETE CASCADE,
  session_id         uuid REFERENCES chat_sessions(id) ON DELETE SET NULL,
  provider           text NOT NULL,
  model              text NOT NULL,
  status             text NOT NULL CHECK (status IN ('ok', 'error', 'invalid_output', 'low_confidence')),
  latency_ms         integer NOT NULL CHECK (latency_ms >= 0),
  prompt_tokens      integer,
  completion_tokens  integer,
  request            jsonb,
  response           jsonb,
  error              text,
  created_at         timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX ai_interactions_session_idx ON ai_interactions (session_id);
-- BRIN fits an append-only log: tiny index, fast time-range scans
CREATE INDEX ai_interactions_created_brin ON ai_interactions USING brin (created_at);

CREATE TRIGGER businesses_updated_at BEFORE UPDATE ON businesses
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER services_updated_at BEFORE UPDATE ON services
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER chat_sessions_updated_at BEFORE UPDATE ON chat_sessions
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER appointments_updated_at BEFORE UPDATE ON appointments
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();
