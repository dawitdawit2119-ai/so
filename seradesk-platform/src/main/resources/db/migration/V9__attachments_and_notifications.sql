-- Letter attachments (object-storage backed) and the notifications store.

CREATE TABLE IF NOT EXISTS letters.letter_attachments (
    id                   VARCHAR(64) PRIMARY KEY,
    tenant_id            VARCHAR(64)  NOT NULL,
    letter_id            VARCHAR(64)  NOT NULL REFERENCES letters.letters (id),
    file_name            VARCHAR(255) NOT NULL,
    content_type         VARCHAR(128),
    size_bytes           BIGINT       NOT NULL,
    storage_key          VARCHAR(512) NOT NULL,
    status               VARCHAR(32)  NOT NULL,
    uploaded_by_actor_id VARCHAR(64),
    created_at           TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at           TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_letter_attachments_letter
    ON letters.letter_attachments (tenant_id, letter_id);

CREATE SCHEMA IF NOT EXISTS notifications;

CREATE TABLE IF NOT EXISTS notifications.notifications (
    id                    VARCHAR(64)  PRIMARY KEY,
    tenant_id             VARCHAR(64)  NOT NULL,
    recipient_position_id VARCHAR(64),
    event_name            VARCHAR(128) NOT NULL,
    payload               JSONB        NOT NULL,
    is_read               BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at            TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_notifications_recipient
    ON notifications.notifications (tenant_id, recipient_position_id, created_at DESC);
