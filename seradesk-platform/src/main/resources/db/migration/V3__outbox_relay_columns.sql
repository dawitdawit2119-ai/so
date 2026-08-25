-- Upgrade outbox.events for the real relay: aggregate typing, restored request
-- context, retry accounting, and publication timestamps.

ALTER TABLE outbox.events ADD COLUMN IF NOT EXISTS aggregate_type VARCHAR(64);
ALTER TABLE outbox.events ADD COLUMN IF NOT EXISTS correlation_id VARCHAR(64);
ALTER TABLE outbox.events ADD COLUMN IF NOT EXISTS user_id VARCHAR(64);
ALTER TABLE outbox.events ADD COLUMN IF NOT EXISTS attempts INT NOT NULL DEFAULT 0;
ALTER TABLE outbox.events ADD COLUMN IF NOT EXISTS last_error TEXT;
ALTER TABLE outbox.events ADD COLUMN IF NOT EXISTS published_at TIMESTAMP WITH TIME ZONE;

ALTER TABLE outbox.events ALTER COLUMN created_at SET NOT NULL;

-- Partial index so the relay's PENDING scan stays cheap as published rows accumulate.
CREATE INDEX IF NOT EXISTS idx_outbox_pending ON outbox.events (created_at) WHERE status = 'PENDING';
