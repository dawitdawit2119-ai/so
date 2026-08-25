-- Initialize PostgreSQL Schemas for SmartOffice v2 Platform Kernel

CREATE SCHEMA IF NOT EXISTS iam;
CREATE SCHEMA IF NOT EXISTS booking;
CREATE SCHEMA IF NOT EXISTS record;
CREATE SCHEMA IF NOT EXISTS dms;
CREATE SCHEMA IF NOT EXISTS performance;
CREATE SCHEMA IF NOT EXISTS outbox;

-- Org Closure Table for single-query organizational hierarchy lookups
CREATE TABLE IF NOT EXISTS iam.org_closure (
    ancestor_id VARCHAR(64) NOT NULL,
    descendant_id VARCHAR(64) NOT NULL,
    depth INT NOT NULL,
    PRIMARY KEY (ancestor_id, descendant_id)
);

-- Transactional Outbox Table for atomic domain event publication
CREATE TABLE IF NOT EXISTS outbox.events (
    id VARCHAR(64) PRIMARY KEY,
    event_name VARCHAR(128) NOT NULL,
    aggregate_id VARCHAR(64) NOT NULL,
    tenant_id VARCHAR(64) NOT NULL,
    payload JSONB NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_outbox_status ON outbox.events (status);
