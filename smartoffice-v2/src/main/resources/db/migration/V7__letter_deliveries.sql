-- The receiving side of correspondence: one row per recipient position,
-- forming a reassignment tree via parent_delivery_id.

CREATE TABLE IF NOT EXISTS record.letter_deliveries (
    id                    VARCHAR(64) PRIMARY KEY,
    tenant_id             VARCHAR(64) NOT NULL,
    letter_id             VARCHAR(64) NOT NULL REFERENCES record.letters (id),
    recipient_position_id VARCHAR(64) NOT NULL,
    assigner_actor_id     VARCHAR(64),
    parent_delivery_id    VARCHAR(64) REFERENCES record.letter_deliveries (id),
    channel               VARCHAR(32) NOT NULL,
    status                VARCHAR(32) NOT NULL,
    remark                TEXT,
    created_at            TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at_ethiopian  VARCHAR(64),
    responded_at          TIMESTAMP WITH TIME ZONE,
    updated_at            TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_letter_deliveries_recipient
    ON record.letter_deliveries (tenant_id, recipient_position_id, channel);
CREATE INDEX IF NOT EXISTS idx_letter_deliveries_letter
    ON record.letter_deliveries (tenant_id, letter_id);
