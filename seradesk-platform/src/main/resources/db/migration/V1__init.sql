-- Initialize PostgreSQL Schemas for SeraDesk v2 Platform Core

CREATE SCHEMA IF NOT EXISTS identity;
CREATE SCHEMA IF NOT EXISTS reservations;
CREATE SCHEMA IF NOT EXISTS letters;
CREATE SCHEMA IF NOT EXISTS documents;
CREATE SCHEMA IF NOT EXISTS goals;
CREATE SCHEMA IF NOT EXISTS outbox;

-- Org Closure Table for single-query organizational hierarchy lookups
CREATE TABLE IF NOT EXISTS identity.org_closure (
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
