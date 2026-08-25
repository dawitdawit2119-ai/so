-- Letter attachments (object-storage backed) and the notification store.

CREATE TABLE IF NOT EXISTS record.letter_attachments (
    id                   VARCHAR(64) PRIMARY KEY,
    tenant_id            VARCHAR(64)  NOT NULL,
    letter_id            VARCHAR(64)  NOT NULL REFERENCES record.letters (id),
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
    ON record.letter_attachments (tenant_id, letter_id);

CREATE SCHEMA IF NOT EXISTS notification;

CREATE TABLE IF NOT EXISTS notification.notifications (
    id                    VARCHAR(64)  PRIMARY KEY,
    tenant_id             VARCHAR(64)  NOT NULL,
    recipient_position_id VARCHAR(64),
    event_name            VARCHAR(128) NOT NULL,
    payload               JSONB        NOT NULL,
    is_read               BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at            TIMESTAMP WITH TIME ZONE NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_notifications_recipient
    ON notification.notifications (tenant_id, recipient_position_id, created_at DESC);
